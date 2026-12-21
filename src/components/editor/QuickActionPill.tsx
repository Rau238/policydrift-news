'use client';

import React from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import {
  Copy,
  Lock,
  Unlock,
  Trash2,
  MoreHorizontal,
  ArrowUp,
  ArrowDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from 'lucide-react';
import { useEditorStore, type CanvasElement } from '../../store/useEditorStore';

export interface QuickActionPillProps {
  element?: CanvasElement | null;
  className?: string;
}

const ICON_BTN_CLASS =
  'inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-200 transition-colors hover:bg-zinc-700/80 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-violet-500 disabled:opacity-40';

const MENU_ITEM_CLASS =
  'flex cursor-pointer select-none items-center gap-2 rounded px-2.5 py-1.5 text-xs text-zinc-200 outline-none data-[highlighted]:bg-zinc-700 data-[highlighted]:text-white';

export function QuickActionPill({
  element: propElement,
  className = '',
}: QuickActionPillProps) {
  const pages = useEditorStore((s) => s.pages);
  const currentPageIndex = useEditorStore((s) => s.currentPageIndex);
  const selectedElementId = useEditorStore((s) => s.selectedElementId);
  const duplicateElement = useEditorStore((s) => s.duplicateElement);
  const updateElement = useEditorStore((s) => s.updateElement);
  const deleteElement = useEditorStore((s) => s.deleteElement);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const alignToPage = useEditorStore((s) => s.alignToPage);
  const copyElement = useEditorStore((s) => s.copyElement);
  const saveSnapshot = useEditorStore((s) => s.saveSnapshot);

  const currentPage = pages[currentPageIndex];
  const element =
    propElement ??
    currentPage?.elements.find((el) => el.id === selectedElementId) ??
    null;

  if (!element) return null;

  const handleToggleLock = () => {
    saveSnapshot();
    updateElement(element.id, { locked: !element.locked });
  };

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full border border-zinc-700 bg-[#1e1f22] px-1.5 py-1 shadow-xl ${className}`}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className={ICON_BTN_CLASS}
        onClick={() => duplicateElement(element.id)}
        title="Duplicate (Ctrl+D)"
        aria-label="Duplicate"
      >
        <Copy className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        className={ICON_BTN_CLASS}
        onClick={handleToggleLock}
        title={element.locked ? 'Unlock (Alt+Shift+L)' : 'Lock (Alt+Shift+L)'}
        aria-label={element.locked ? 'Unlock' : 'Lock'}
      >
        {element.locked ? (
          <Lock className="h-3.5 w-3.5 text-amber-400" />
        ) : (
          <Unlock className="h-3.5 w-3.5" />
        )}
      </button>

      <button
        type="button"
        className={`${ICON_BTN_CLASS} hover:bg-red-500/20 hover:text-red-400`}
        onClick={() => deleteElement(element.id)}
        disabled={element.locked}
        title="Delete (DELETE)"
        aria-label="Delete"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>

      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            className={ICON_BTN_CLASS}
            title="More actions"
            aria-label="More actions"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            sideOffset={6}
            align="center"
            className="z-50 min-w-[180px] rounded-lg border border-zinc-700 bg-[#1e1f22] p-1 shadow-2xl"
          >
            <DropdownMenu.Item
              className={MENU_ITEM_CLASS}
              onSelect={() => copyElement(element.id)}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className={MENU_ITEM_CLASS}
              onSelect={() => bringForward(element.id)}
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Bring forward</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className={MENU_ITEM_CLASS}
              onSelect={() => sendBackward(element.id)}
            >
              <ArrowDown className="h-3.5 w-3.5" />
              <span>Send backward</span>
            </DropdownMenu.Item>
            <DropdownMenu.Separator className="my-1 h-px bg-zinc-700" />
            <DropdownMenu.Item
              className={MENU_ITEM_CLASS}
              onSelect={() => alignToPage(element.id, 'left')}
            >
              <AlignLeft className="h-3.5 w-3.5" />
              <span>Align left</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className={MENU_ITEM_CLASS}
              onSelect={() => alignToPage(element.id, 'center')}
            >
              <AlignCenter className="h-3.5 w-3.5" />
              <span>Align center</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className={MENU_ITEM_CLASS}
              onSelect={() => alignToPage(element.id, 'right')}
            >
              <AlignRight className="h-3.5 w-3.5" />
              <span>Align right</span>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}
