import { create } from 'zustand';

export type ElementType = 'text' | 'image' | 'shape';

export type PageAlignment =
  | 'left'
  | 'center'
  | 'right'
  | 'top'
  | 'middle'
  | 'bottom';

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  content: string;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  zIndex: number;
  locked: boolean;
  opacity: number;
}

export interface Page {
  id: string;
  width: number;
  height: number;
  backgroundColor: string;
  elements: CanvasElement[];
}

export interface EditorSnapshot {
  pages: Page[];
  currentPageIndex: number;
  selectedElementId: string | null;
}

export interface EditorHistory {
  past: EditorSnapshot[];
  future: EditorSnapshot[];
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface EditorState {
  projectId: string | null;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  pages: Page[];
  currentPageIndex: number;
  selectedElementId: string | null;
  zoom: number;
  clipboard: CanvasElement | null;
  history: EditorHistory;

  setProjectId: (projectId: string | null) => void;
  loadProject: (projectId: string) => Promise<void>;
  saveNow: () => Promise<void>;

  addElement: (element: Partial<CanvasElement> & { type: ElementType }) => string;
  updateElement: (id: string, updates: Partial<Omit<CanvasElement, 'id'>>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => string | null;
  copyElement: (id: string) => void;
  pasteElement: () => string | null;
  selectElement: (id: string | null) => void;

  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  alignToPage: (id: string, alignment: PageAlignment) => void;

  addPage: (page?: Partial<Omit<Page, 'id' | 'elements'>>) => string;
  setCurrentPage: (index: number) => void;
  setZoom: (zoom: number) => void;

  undo: () => void;
  redo: () => void;
  saveSnapshot: () => void;
}

const MAX_HISTORY = 50;
const DEFAULT_PAGE_WIDTH = 800;
const DEFAULT_PAGE_HEIGHT = 1100;
const DEFAULT_PAGE_BG = '#ffffff';
const MIN_ZOOM = 10;
const MAX_ZOOM = 400;

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function clonePages(pages: Page[]): Page[] {
  return pages.map((page) => ({
    ...page,
    elements: page.elements.map((el) => ({ ...el })),
  }));
}

function createSnapshot(
  pages: Page[],
  currentPageIndex: number,
  selectedElementId: string | null
): EditorSnapshot {
  return {
    pages: clonePages(pages),
    currentPageIndex,
    selectedElementId,
  };
}

function pushHistory(
  history: EditorHistory,
  snapshot: EditorSnapshot
): EditorHistory {
  const past = [...history.past, snapshot];
  if (past.length > MAX_HISTORY) {
    past.shift();
  }
  return { past, future: [] };
}

function createDefaultPage(
  overrides?: Partial<Omit<Page, 'id' | 'elements'>>
): Page {
  return {
    id: generateId('page'),
    width: overrides?.width ?? DEFAULT_PAGE_WIDTH,
    height: overrides?.height ?? DEFAULT_PAGE_HEIGHT,
    backgroundColor: overrides?.backgroundColor ?? DEFAULT_PAGE_BG,
    elements: [],
  };
}

function getDefaultElementValues(
  type: ElementType,
  nextZIndex: number
): CanvasElement {
  const base = {
    id: generateId(type),
    type,
    x: 40,
    y: 40,
    width: 200,
    height: 100,
    rotation: 0,
    content: '',
    zIndex: nextZIndex,
    locked: false,
    opacity: 1,
  };

  if (type === 'text') {
    return {
      ...base,
      content: 'Double-click to edit',
      fontSize: 16,
      fontFamily: 'Inter, sans-serif',
      color: '#111827',
    };
  }

  if (type === 'shape') {
    return {
      ...base,
      width: 150,
      height: 150,
      color: '#3b82f6',
      content: 'rectangle',
    };
  }

  return base;
}

const initialPage = createDefaultPage();

export const useEditorStore = create<EditorState>((set, get) => ({
  projectId: null,
  saveStatus: 'idle',
  lastSavedAt: null,
  pages: [initialPage],
  currentPageIndex: 0,
  selectedElementId: null,
  zoom: 100,
  clipboard: null,
  history: {
    past: [],
    future: [],
  },

  setProjectId: (projectId) => {
    set({ projectId });
  },

  loadProject: async (projectId) => {
    set({ projectId, saveStatus: 'idle' });
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}`);
      if (!res.ok) throw new Error(`Failed to load project (${res.status})`);
      const data = (await res.json()) as { pages?: Page[]; updatedAt?: string };
      if (Array.isArray(data.pages) && data.pages.length > 0) {
        isHydratingProject = true;
        set({
          pages: data.pages,
          currentPageIndex: 0,
          selectedElementId: null,
          lastSavedAt: data.updatedAt ?? new Date().toISOString(),
          saveStatus: 'saved',
          history: { past: [], future: [] },
        });
        isHydratingProject = false;
      }
    } catch {
      set({ saveStatus: 'error' });
    }
  },

  saveNow: async () => {
    const { projectId, pages } = get();
    if (!projectId) return;

    set({ saveStatus: 'saving' });
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pages }),
      });
      if (!res.ok) throw new Error(`Failed to save project (${res.status})`);
      const data = (await res.json()) as { updatedAt?: string };
      set({
        saveStatus: 'saved',
        lastSavedAt: data.updatedAt ?? new Date().toISOString(),
      });
    } catch {
      set({ saveStatus: 'error' });
    }
  },

  addElement: (element) => {
    const state = get();
    const page = state.pages[state.currentPageIndex];
    if (!page) return '';

    const snapshot = createSnapshot(
      state.pages,
      state.currentPageIndex,
      state.selectedElementId
    );
    const maxZ = page.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);
    const defaults = getDefaultElementValues(element.type, maxZ + 1);
    const newElement: CanvasElement = {
      ...defaults,
      ...element,
      id: element.id ?? defaults.id,
      zIndex: element.zIndex ?? defaults.zIndex,
    };

    const nextPages = state.pages.map((p, idx) =>
      idx === state.currentPageIndex
        ? { ...p, elements: [...p.elements, newElement] }
        : p
    );

    set({
      pages: nextPages,
      selectedElementId: newElement.id,
      history: pushHistory(state.history, snapshot),
    });

    return newElement.id;
  },

  updateElement: (id, updates) => {
    set((state) => {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;

      const target = page.elements.find((el) => el.id === id);
      if (!target) return state;

      const nextPages = state.pages.map((p, idx) =>
        idx === state.currentPageIndex
          ? {
              ...p,
              elements: p.elements.map((el) =>
                el.id === id ? { ...el, ...updates, id: el.id } : el
              ),
            }
          : p
      );

      return { pages: nextPages };
    });
  },

  deleteElement: (id) => {
    set((state) => {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;

      const target = page.elements.find((el) => el.id === id);
      if (!target || target.locked) return state;

      const snapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      const nextPages = state.pages.map((p, idx) =>
        idx === state.currentPageIndex
          ? { ...p, elements: p.elements.filter((el) => el.id !== id) }
          : p
      );

      return {
        pages: nextPages,
        selectedElementId:
          state.selectedElementId === id ? null : state.selectedElementId,
        history: pushHistory(state.history, snapshot),
      };
    });
  },

  duplicateElement: (id) => {
    const state = get();
    const page = state.pages[state.currentPageIndex];
    if (!page) return null;

    const target = page.elements.find((el) => el.id === id);
    if (!target) return null;

    const snapshot = createSnapshot(
      state.pages,
      state.currentPageIndex,
      state.selectedElementId
    );
    const maxZ = page.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);
    const newId = generateId(target.type);
    const copy: CanvasElement = {
      ...target,
      id: newId,
      x: target.x + 20,
      y: target.y + 20,
      zIndex: maxZ + 1,
      locked: false,
    };

    const nextPages = state.pages.map((p, idx) =>
      idx === state.currentPageIndex
        ? { ...p, elements: [...p.elements, copy] }
        : p
    );

    set({
      pages: nextPages,
      selectedElementId: newId,
      history: pushHistory(state.history, snapshot),
    });

    return newId;
  },

  selectElement: (id) => {
    set({ selectedElementId: id });
  },

  copyElement: (id) => {
    const state = get();
    const page = state.pages[state.currentPageIndex];
    const target = page?.elements.find((el) => el.id === id);
    if (!target) return;
    set({ clipboard: { ...target } });
  },

  pasteElement: () => {
    const state = get();
    const clip = state.clipboard;
    const page = state.pages[state.currentPageIndex];
    if (!clip || !page) return null;

    const snapshot = createSnapshot(
      state.pages,
      state.currentPageIndex,
      state.selectedElementId
    );
    const maxZ = page.elements.reduce((max, el) => Math.max(max, el.zIndex), 0);
    const newId = generateId(clip.type);
    const pasted: CanvasElement = {
      ...clip,
      id: newId,
      x: clip.x + 20,
      y: clip.y + 20,
      zIndex: maxZ + 1,
      locked: false,
    };

    const nextPages = state.pages.map((p, idx) =>
      idx === state.currentPageIndex
        ? { ...p, elements: [...p.elements, pasted] }
        : p
    );

    set({
      pages: nextPages,
      selectedElementId: newId,
      history: pushHistory(state.history, snapshot),
    });

    return newId;
  },

  bringForward: (id) => {
    set((state) => {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;

      const sorted = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);
      const index = sorted.findIndex((el) => el.id === id);
      if (index === -1 || index === sorted.length - 1) return state;

      const snapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      const nextSorted = [...sorted];
      [nextSorted[index], nextSorted[index + 1]] = [
        nextSorted[index + 1],
        nextSorted[index],
      ];
      const zIndexMap = new Map(
        nextSorted.map((el, idx) => [el.id, idx + 1])
      );

      const nextPages = state.pages.map((p, idx) =>
        idx === state.currentPageIndex
          ? {
              ...p,
              elements: p.elements.map((el) => ({
                ...el,
                zIndex: zIndexMap.get(el.id) ?? el.zIndex,
              })),
            }
          : p
      );

      return {
        pages: nextPages,
        history: pushHistory(state.history, snapshot),
      };
    });
  },

  sendBackward: (id) => {
    set((state) => {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;

      const sorted = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);
      const index = sorted.findIndex((el) => el.id === id);
      if (index <= 0) return state;

      const snapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      const nextSorted = [...sorted];
      [nextSorted[index - 1], nextSorted[index]] = [
        nextSorted[index],
        nextSorted[index - 1],
      ];
      const zIndexMap = new Map(
        nextSorted.map((el, idx) => [el.id, idx + 1])
      );

      const nextPages = state.pages.map((p, idx) =>
        idx === state.currentPageIndex
          ? {
              ...p,
              elements: p.elements.map((el) => ({
                ...el,
                zIndex: zIndexMap.get(el.id) ?? el.zIndex,
              })),
            }
          : p
      );

      return {
        pages: nextPages,
        history: pushHistory(state.history, snapshot),
      };
    });
  },

  bringToFront: (id) => {
    set((state) => {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;

      const sorted = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);
      const index = sorted.findIndex((el) => el.id === id);
      if (index === -1 || index === sorted.length - 1) return state;

      const snapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      const [item] = sorted.splice(index, 1);
      sorted.push(item);
      const zIndexMap = new Map(sorted.map((el, idx) => [el.id, idx + 1]));

      const nextPages = state.pages.map((p, idx) =>
        idx === state.currentPageIndex
          ? {
              ...p,
              elements: p.elements.map((el) => ({
                ...el,
                zIndex: zIndexMap.get(el.id) ?? el.zIndex,
              })),
            }
          : p
      );

      return {
        pages: nextPages,
        history: pushHistory(state.history, snapshot),
      };
    });
  },

  sendToBack: (id) => {
    set((state) => {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;

      const sorted = [...page.elements].sort((a, b) => a.zIndex - b.zIndex);
      const index = sorted.findIndex((el) => el.id === id);
      if (index <= 0) return state;

      const snapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      const [item] = sorted.splice(index, 1);
      sorted.unshift(item);
      const zIndexMap = new Map(sorted.map((el, idx) => [el.id, idx + 1]));

      const nextPages = state.pages.map((p, idx) =>
        idx === state.currentPageIndex
          ? {
              ...p,
              elements: p.elements.map((el) => ({
                ...el,
                zIndex: zIndexMap.get(el.id) ?? el.zIndex,
              })),
            }
          : p
      );

      return {
        pages: nextPages,
        history: pushHistory(state.history, snapshot),
      };
    });
  },

  alignToPage: (id, alignment) => {
    set((state) => {
      const page = state.pages[state.currentPageIndex];
      if (!page) return state;

      const target = page.elements.find((el) => el.id === id);
      if (!target || target.locked) return state;

      const snapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      let { x, y } = target;
      switch (alignment) {
        case 'left':
          x = 0;
          break;
        case 'center':
          x = (page.width - target.width) / 2;
          break;
        case 'right':
          x = page.width - target.width;
          break;
        case 'top':
          y = 0;
          break;
        case 'middle':
          y = (page.height - target.height) / 2;
          break;
        case 'bottom':
          y = page.height - target.height;
          break;
      }

      const nextPages = state.pages.map((p, idx) =>
        idx === state.currentPageIndex
          ? {
              ...p,
              elements: p.elements.map((el) =>
                el.id === id ? { ...el, x, y } : el
              ),
            }
          : p
      );

      return {
        pages: nextPages,
        history: pushHistory(state.history, snapshot),
      };
    });
  },

  addPage: (pageOverrides) => {
    const state = get();
    const snapshot = createSnapshot(
      state.pages,
      state.currentPageIndex,
      state.selectedElementId
    );
    const newPage = createDefaultPage(pageOverrides);
    const nextPages = [...state.pages, newPage];

    set({
      pages: nextPages,
      currentPageIndex: nextPages.length - 1,
      selectedElementId: null,
      history: pushHistory(state.history, snapshot),
    });

    return newPage.id;
  },

  setCurrentPage: (index) => {
    set((state) => {
      if (index < 0 || index >= state.pages.length) return state;
      if (index === state.currentPageIndex) return state;
      return {
        currentPageIndex: index,
        selectedElementId: null,
      };
    });
  },

  setZoom: (zoom) => {
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom)));
    set({ zoom: clamped });
  },

  saveSnapshot: () => {
    set((state) => ({
      history: pushHistory(
        state.history,
        createSnapshot(
          state.pages,
          state.currentPageIndex,
          state.selectedElementId
        )
      ),
    }));
  },

  undo: () => {
    set((state) => {
      if (state.history.past.length === 0) return state;

      const past = [...state.history.past];
      const previous = past.pop()!;
      const currentSnapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      return {
        pages: clonePages(previous.pages),
        currentPageIndex: previous.currentPageIndex,
        selectedElementId: previous.selectedElementId,
        history: {
          past,
          future: [currentSnapshot, ...state.history.future],
        },
      };
    });
  },

  redo: () => {
    set((state) => {
      if (state.history.future.length === 0) return state;

      const future = [...state.history.future];
      const next = future.shift()!;
      const currentSnapshot = createSnapshot(
        state.pages,
        state.currentPageIndex,
        state.selectedElementId
      );

      return {
        pages: clonePages(next.pages),
        currentPageIndex: next.currentPageIndex,
        selectedElementId: next.selectedElementId,
        history: {
          past: [...state.history.past, currentSnapshot],
          future,
        },
      };
    });
  },
}));

const AUTOSAVE_DEBOUNCE_MS = 800;
let autoSaveTimer: ReturnType<typeof setTimeout> | null = null;
let isHydratingProject = false;

useEditorStore.subscribe((state, prevState) => {
  if (isHydratingProject) return;
  if (!state.projectId) return;
  if (state.pages === prevState.pages) return;

  if (state.saveStatus !== 'saving') {
    useEditorStore.setState({ saveStatus: 'saving' });
  }

  if (autoSaveTimer) {
    clearTimeout(autoSaveTimer);
  }
  autoSaveTimer = setTimeout(() => {
    autoSaveTimer = null;
    void useEditorStore.getState().saveNow();
  }, AUTOSAVE_DEBOUNCE_MS);
});
