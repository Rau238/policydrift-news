'use client';

import React from 'react';
import * as ContextMenu from '@radix-ui/react-context-menu';
import { ChevronRight, Crown } from 'lucide-react';
import { useEditorStore, type CanvasElement } from '../../store/useEditorStore';
import { ShortcutBadge } from './ShortcutBadge';

export interface ElementContextMenuProps {
  element: CanvasElement;
  children: React.ReactNode;
  onAction?: (action: string, element: CanvasElement) => void;
}

const CONTENT_CLASS =
  'z-50 min-w-[240px] rounded-lg border border-zinc-700 bg-[#1e1f22] p-1 text-zinc-100 shadow-2xl';

const ITEM_CLASS =
  'relative flex cursor-pointer select-none items-center justify-between rounded px-2.5 py-1.5 text-xs text-zinc-200 outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[highlighted]:bg-zinc-700 data-[highlighted]:text-white';

const SEPARATOR_CLASS = 'my-1 h-px bg-zinc-700';

export function ElementContextMenu({
  element,
  children,
  onAction,
}: ElementContextMenuProps) {
  const clipboard = useEditorStore((s) => s.clipboard);
  const copyElement = useEditorStore((s) => s.copyElement);
  const pasteElement = useEditorStore((s) => s.pasteElement);
  const duplicateElement = useEditorStore((s) => s.duplicateElement);
  const deleteElement = useEditorStore((s) => s.deleteElement);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);
  const bringToFront = useEditorStore((s) => s.bringToFront);
  const sendToBack = useEditorStore((s) => s.sendToBack);
  const alignToPage = useEditorStore((s) => s.alignToPage);
  const updateElement = useEditorStore((s) => s.updateElement);
  const saveSnapshot = useEditorStore((s) => s.saveSnapshot);

  const emit = (action: string) => {
    onAction?.(action, element);
  };

  const handleToggleLock = () => {
    saveSnapshot();
    updateElement(element.id, { locked: !element.locked });
  };

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>

      <ContextMenu.Portal>
        <ContextMenu.Content className={CONTENT_CLASS}>
          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => copyElement(element.id)}
          >
            <span>Copy</span>
            <ShortcutBadge>Ctrl+C</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className={ITEM_CLASS}>
              <span>Copy style</span>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className={CONTENT_CLASS} sideOffset={4}>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  onSelect={() => emit('copy-text-style')}
                >
                  <span>Copy text style</span>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  onSelect={() => emit('copy-color')}
                >
                  <span>Copy color</span>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  onSelect={() => emit('copy-all-style')}
                >
                  <span>Copy all</span>
                </ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Item
            className={ITEM_CLASS}
            disabled={!clipboard}
            onSelect={() => pasteElement()}
          >
            <span>Paste</span>
            <ShortcutBadge>Ctrl+V</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => duplicateElement(element.id)}
          >
            <span>Duplicate</span>
            <ShortcutBadge>Ctrl+D</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={`${ITEM_CLASS} text-red-400 data-[highlighted]:bg-red-500/20 data-[highlighted]:text-red-300`}
            disabled={element.locked}
            onSelect={() => deleteElement(element.id)}
          >
            <span>Delete</span>
            <ShortcutBadge>DELETE</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Separator className={SEPARATOR_CLASS} />

          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className={ITEM_CLASS}>
              <span>Layer</span>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className={CONTENT_CLASS} sideOffset={4}>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  onSelect={() => bringForward(element.id)}
                >
                  <span>Bring Forward</span>
                  <ShortcutBadge>Ctrl+]</ShortcutBadge>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  onSelect={() => sendBackward(element.id)}
                >
                  <span>Send Backward</span>
                  <ShortcutBadge>Ctrl+[</ShortcutBadge>
                </ContextMenu.Item>
                <ContextMenu.Separator className={SEPARATOR_CLASS} />
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  onSelect={() => bringToFront(element.id)}
                >
                  <span>Bring to Front</span>
                  <ShortcutBadge>Ctrl+Shift+]</ShortcutBadge>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  onSelect={() => sendToBack(element.id)}
                >
                  <span>Send to Back</span>
                  <ShortcutBadge>Ctrl+Shift+[</ShortcutBadge>
                </ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className={ITEM_CLASS}>
              <span>Align to page</span>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent className={CONTENT_CLASS} sideOffset={4}>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  disabled={element.locked}
                  onSelect={() => alignToPage(element.id, 'left')}
                >
                  <span>Left</span>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  disabled={element.locked}
                  onSelect={() => alignToPage(element.id, 'center')}
                >
                  <span>Center</span>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  disabled={element.locked}
                  onSelect={() => alignToPage(element.id, 'right')}
                >
                  <span>Right</span>
                </ContextMenu.Item>
                <ContextMenu.Separator className={SEPARATOR_CLASS} />
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  disabled={element.locked}
                  onSelect={() => alignToPage(element.id, 'top')}
                >
                  <span>Top</span>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  disabled={element.locked}
                  onSelect={() => alignToPage(element.id, 'middle')}
                >
                  <span>Middle</span>
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={ITEM_CLASS}
                  disabled={element.locked}
                  onSelect={() => alignToPage(element.id, 'bottom')}
                >
                  <span>Bottom</span>
                </ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Separator className={SEPARATOR_CLASS} />

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('resize-canvas')}
          >
            <span>Resize canvas to selection</span>
            <Crown className="ml-4 h-3.5 w-3.5 text-amber-400" />
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('create-component')}
          >
            <span>Create component</span>
            <Crown className="ml-4 h-3.5 w-3.5 text-amber-400" />
          </ContextMenu.Item>

          <ContextMenu.Separator className={SEPARATOR_CLASS} />

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('comment')}
          >
            <span>Comment</span>
            <ShortcutBadge>Ctrl+Alt+N</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={handleToggleLock}
          >
            <span>{element.locked ? 'Unlock' : 'Lock'}</span>
            <ShortcutBadge>Alt+Shift+L</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('link')}
          >
            <span>Link</span>
            <ShortcutBadge>Ctrl+K</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('show-timing')}
          >
            <span>Show element timing</span>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('alt-text')}
          >
            <span>Alternative text</span>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('download-selection')}
          >
            <span>Download selection</span>
          </ContextMenu.Item>

          <ContextMenu.Item
            className={ITEM_CLASS}
            onSelect={() => emit('info')}
          >
            <span>Info</span>
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
