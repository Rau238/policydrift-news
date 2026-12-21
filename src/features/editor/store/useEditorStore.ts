"use client";

import { create } from "zustand";

export type ElementType = "text" | "image" | "shape";
export type LayerDirection = "front" | "back" | "forward" | "backward";
export type ElementAlignment =
  | "left"
  | "center"
  | "right"
  | "top"
  | "middle"
  | "bottom";

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  locked?: boolean;
  // Text properties
  text?: string;
  fontSize?: number;
  fontWeight?: number | string;
  color?: string;
  textAlign?: "left" | "center" | "right";
  // Image properties
  src?: string;
  alt?: string;
  // Shape properties
  fill?: string;
  borderRadius?: number;
}

export interface EditorPage {
  id: string;
  name: string;
  width: number;
  height: number;
  background: string;
  elements: CanvasElement[];
}

interface EditorState {
  pages: EditorPage[];
  activePageId: string;
  selectedElementId: string | null;
  zoom: number;
  showGrid: boolean;
  isFullscreen: boolean;
  setActivePage: (pageId: string) => void;
  addPage: () => void;
  selectElement: (elementId: string | null) => void;
  updateElement: (
    pageIdOrElementId: string,
    elementIdOrPatch: string | Partial<CanvasElement>,
    maybePatch?: Partial<CanvasElement>
  ) => void;
  duplicateElement: (id: string) => void;
  deleteElement: (id: string) => void;
  toggleLock: (id: string) => void;
  changeLayerOrder: (id: string, direction: LayerDirection) => void;
  alignElement: (id: string, alignment: ElementAlignment) => void;
  downloadElement: (id: string) => void;
  setZoom: (zoom: number) => void;
  toggleGrid: () => void;
  toggleFullscreen: () => void;
}

const INITIAL_PAGES: EditorPage[] = [
  {
    id: "page-1",
    name: "Page 1",
    width: 800,
    height: 450,
    background: "#ffffff",
    elements: [
      {
        id: "el-1",
        type: "shape",
        x: 40,
        y: 40,
        width: 220,
        height: 120,
        fill: "#6366f1",
        borderRadius: 12,
      },
      {
        id: "el-2",
        type: "text",
        x: 64,
        y: 72,
        width: 480,
        height: 60,
        text: "Headline Studio Canvas",
        fontSize: 36,
        fontWeight: 700,
        color: "#0f172a",
        textAlign: "left",
      },
      {
        id: "el-3",
        type: "text",
        x: 64,
        y: 140,
        width: 420,
        height: 40,
        text: "Drag and resize any element with live store sync.",
        fontSize: 16,
        fontWeight: 400,
        color: "#475569",
        textAlign: "left",
      },
    ],
  },
  {
    id: "page-2",
    name: "Page 2",
    width: 800,
    height: 450,
    background: "#f8fafc",
    elements: [
      {
        id: "el-4",
        type: "text",
        x: 80,
        y: 180,
        width: 640,
        height: 80,
        text: "Second Page Artboard",
        fontSize: 40,
        fontWeight: 700,
        color: "#1e293b",
        textAlign: "center",
      },
    ],
  },
];

export const useEditorStore = create<EditorState>((set, get) => ({
  pages: INITIAL_PAGES,
  activePageId: "page-1",
  selectedElementId: null,
  zoom: 100,
  showGrid: false,
  isFullscreen: false,

  setActivePage: (pageId) =>
    set({ activePageId: pageId, selectedElementId: null }),

  addPage: () =>
    set((state) => {
      const nextIndex = state.pages.length + 1;
      const newPage: EditorPage = {
        id: `page-${Date.now()}`,
        name: `Page ${nextIndex}`,
        width: 800,
        height: 450,
        background: "#ffffff",
        elements: [],
      };
      return {
        pages: [...state.pages, newPage],
        activePageId: newPage.id,
        selectedElementId: null,
      };
    }),

  selectElement: (elementId) => set({ selectedElementId: elementId }),

  updateElement: (pageIdOrElementId, elementIdOrPatch, maybePatch) =>
    set((state) => {
      const isShortForm = typeof elementIdOrPatch === "object";
      const targetPageId = isShortForm
        ? state.activePageId
        : pageIdOrElementId;
      const targetElementId = isShortForm
        ? pageIdOrElementId
        : (elementIdOrPatch as string);
      const patch = isShortForm
        ? elementIdOrPatch
        : (maybePatch ?? {});

      return {
        pages: state.pages.map((page) =>
          page.id !== targetPageId
            ? page
            : {
                ...page,
                elements: page.elements.map((el) =>
                  el.id === targetElementId ? { ...el, ...patch } : el
                ),
              }
        ),
      };
    }),

  duplicateElement: (id) =>
    set((state) => {
      const newId = `el-${Date.now()}`;
      return {
        selectedElementId: newId,
        pages: state.pages.map((page) => {
          if (page.id !== state.activePageId) return page;
          const original = page.elements.find((el) => el.id === id);
          if (!original) return page;
          const clone: CanvasElement = {
            ...original,
            id: newId,
            x: original.x + 20,
            y: original.y + 20,
          };
          return { ...page, elements: [...page.elements, clone] };
        }),
      };
    }),

  deleteElement: (id) =>
    set((state) => ({
      selectedElementId:
        state.selectedElementId === id ? null : state.selectedElementId,
      pages: state.pages.map((page) =>
        page.id !== state.activePageId
          ? page
          : {
              ...page,
              elements: page.elements.filter((el) => el.id !== id),
            }
      ),
    })),

  toggleLock: (id) =>
    set((state) => ({
      pages: state.pages.map((page) =>
        page.id !== state.activePageId
          ? page
          : {
              ...page,
              elements: page.elements.map((el) =>
                el.id === id ? { ...el, locked: !el.locked } : el
              ),
            }
      ),
    })),

  changeLayerOrder: (id, direction) =>
    set((state) => ({
      pages: state.pages.map((page) => {
        if (page.id !== state.activePageId) return page;
        const idx = page.elements.findIndex((el) => el.id === id);
        if (idx === -1) return page;
        const elements = [...page.elements];
        const [item] = elements.splice(idx, 1);

        if (direction === "front") {
          elements.push(item);
        } else if (direction === "back") {
          elements.unshift(item);
        } else if (direction === "forward") {
          elements.splice(Math.min(elements.length, idx + 1), 0, item);
        } else if (direction === "backward") {
          elements.splice(Math.max(0, idx - 1), 0, item);
        }

        return { ...page, elements };
      }),
    })),

  alignElement: (id, alignment) =>
    set((state) => ({
      pages: state.pages.map((page) => {
        if (page.id !== state.activePageId) return page;
        return {
          ...page,
          elements: page.elements.map((el) => {
            if (el.id !== id) return el;
            switch (alignment) {
              case "left":
                return { ...el, x: 0 };
              case "center":
                return { ...el, x: Math.round((page.width - el.width) / 2) };
              case "right":
                return { ...el, x: Math.max(0, page.width - el.width) };
              case "top":
                return { ...el, y: 0 };
              case "middle":
                return { ...el, y: Math.round((page.height - el.height) / 2) };
              case "bottom":
                return { ...el, y: Math.max(0, page.height - el.height) };
              default:
                return el;
            }
          }),
        };
      }),
    })),

  downloadElement: (id) => {
    const state = get();
    const page = state.pages.find((p) => p.id === state.activePageId);
    const element = page?.elements.find((el) => el.id === id);
    if (!element || typeof document === "undefined") return;

    const blob = new Blob([JSON.stringify(element, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${element.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  setZoom: (zoom) =>
    set({ zoom: Math.max(25, Math.min(250, Math.round(zoom))) }),

  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),

  toggleFullscreen: () =>
    set((state) => ({ isFullscreen: !state.isFullscreen })),
}));
