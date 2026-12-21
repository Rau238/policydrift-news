'use client';

import { useEffect } from 'react';
import { useEditorStore } from '../store/useEditorStore';

export interface UseEditorShortcutsOptions {
  onLink?: (elementId: string) => void;
  onComment?: (elementId: string) => void;
  enabled?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target.isContentEditable
  );
}

export function useEditorShortcuts({
  onLink,
  onComment,
  enabled = true,
}: UseEditorShortcutsOptions = {}) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;

      const state = useEditorStore.getState();
      const selectedId = state.selectedElementId;
      const isMod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      // Ctrl+C — Copy
      if (isMod && !event.shiftKey && !event.altKey && key === 'c') {
        if (!selectedId) return;
        event.preventDefault();
        state.copyElement(selectedId);
        return;
      }

      // Ctrl+V — Paste
      if (isMod && !event.shiftKey && !event.altKey && key === 'v') {
        if (!state.clipboard) return;
        event.preventDefault();
        state.pasteElement();
        return;
      }

      // Ctrl+D — Duplicate
      if (isMod && !event.shiftKey && !event.altKey && key === 'd') {
        if (!selectedId) return;
        event.preventDefault();
        state.duplicateElement(selectedId);
        return;
      }

      // Delete — Delete selected element
      if (!isMod && !event.altKey && event.key === 'Delete') {
        if (!selectedId) return;
        event.preventDefault();
        state.deleteElement(selectedId);
        return;
      }

      // Ctrl+K — Link
      if (isMod && !event.shiftKey && !event.altKey && key === 'k') {
        if (!selectedId) return;
        event.preventDefault();
        onLink?.(selectedId);
        return;
      }

      // Alt+Shift+L — Toggle Lock
      if (!isMod && event.altKey && event.shiftKey && key === 'l') {
        if (!selectedId) return;
        event.preventDefault();
        const page = state.pages[state.currentPageIndex];
        const target = page?.elements.find((el) => el.id === selectedId);
        if (!target) return;
        state.saveSnapshot();
        state.updateElement(selectedId, { locked: !target.locked });
        return;
      }

      // Ctrl+Alt+N — Comment
      if (isMod && event.altKey && !event.shiftKey && key === 'n') {
        if (!selectedId) return;
        event.preventDefault();
        onComment?.(selectedId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onLink, onComment]);
}
