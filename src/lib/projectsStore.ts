import type { Page } from '../store/useEditorStore';

export interface ProjectRecord {
  id: string;
  name: string;
  pages: Page[];
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_PAGE: Page = {
  id: 'page_default_1',
  width: 800,
  height: 1100,
  backgroundColor: '#ffffff',
  elements: [],
};

// Module-level in-memory store for development/local persistence without requiring DB migrations.
// Replace the read/write helpers with your database/ORM client when ready for production.
const projects = new Map<string, ProjectRecord>();

export function getOrCreateProject(id: string): ProjectRecord {
  const existing = projects.get(id);
  if (existing) return existing;

  const now = new Date().toISOString();
  const created: ProjectRecord = {
    id,
    name: `Untitled Project (${id})`,
    pages: [{ ...DEFAULT_PAGE, elements: [] }],
    createdAt: now,
    updatedAt: now,
  };
  projects.set(id, created);
  return created;
}

export function saveProjectPages(
  id: string,
  pages: Page[],
  name?: string
): ProjectRecord {
  const current = getOrCreateProject(id);
  const updated: ProjectRecord = {
    ...current,
    name: typeof name === 'string' && name.trim() ? name.trim() : current.name,
    pages,
    updatedAt: new Date().toISOString(),
  };
  projects.set(id, updated);
  return updated;
}

export function addProjectPage(id: string, page: Page): ProjectRecord {
  const current = getOrCreateProject(id);
  const updated: ProjectRecord = {
    ...current,
    pages: [...current.pages, page],
    updatedAt: new Date().toISOString(),
  };
  projects.set(id, updated);
  return updated;
}

export function deleteProjectPage(
  id: string,
  pageId: string
): { project: ProjectRecord; deleted: boolean } {
  const current = getOrCreateProject(id);
  const nextPages = current.pages.filter((p) => p.id !== pageId);
  const deleted = nextPages.length !== current.pages.length;

  const updated: ProjectRecord = {
    ...current,
    pages: nextPages.length > 0 ? nextPages : [{ ...DEFAULT_PAGE, elements: [] }],
    updatedAt: new Date().toISOString(),
  };
  projects.set(id, updated);
  return { project: updated, deleted };
}
