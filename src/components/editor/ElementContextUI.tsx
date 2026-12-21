"use client";

import React from "react";
import {
  Copy,
  Brush,
  Clipboard,
  CopyPlus,
  Trash2,
  Layers,
  AlignHorizontalSpaceAround,
  MoveHorizontal,
  Hexagon,
  MessageSquarePlus,
  Lock,
  Link2,
  Clock,
  PersonStanding,
  Download,
  Info,
  Crown,
  RotateCcw,
  MoreHorizontal,
  FlipHorizontal2,
  Crop,
  Paintbrush,
  SlidersHorizontal,
  Checkerboard,
} from "lucide-react";
import * as ContextMenu from "@radix-ui/react-context-menu";
import * as Popover from "@radix-ui/react-popover";
import {
  useEditorStore,
  type ElementAlignment,
  type LayerDirection,
} from "@/features/editor/store/useEditorStore";

export interface ShortcutBadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function ShortcutBadge({ children, className = "" }: ShortcutBadgeProps) {
  return (
    <kbd
      className={`ml-auto inline-flex items-center rounded border border-zinc-700 bg-zinc-800/80 px-1.5 py-0.5 font-sans text-[10px] font-medium tracking-wide text-zinc-400 ${className}`}
    >
      {children}
    </kbd>
  );
}

const PRESET_COLORS = [
  "#ffffff",
  "#0f172a",
  "#6366f1",
  "#3b82f6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
];

export interface FloatingToolbarProps {
  elementId: string;
  className?: string;
}

export function FloatingToolbar({
  elementId,
  className = "",
}: FloatingToolbarProps) {
  const { updateElement, deleteElement, duplicateElement, toggleLock } =
    useEditorStore();

  return (
    <div
      role="toolbar"
      aria-label="Element formatting toolbar"
      className={`flex items-center gap-0.5 rounded-lg border border-zinc-800 bg-[#1e1f22] px-1.5 py-1 text-zinc-200 shadow-2xl ${className}`}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        title="Edit"
        className="flex h-7 items-center gap-1 rounded px-2 text-xs font-medium hover:bg-zinc-800 hover:text-white"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Edit</span>
      </button>

      <div className="mx-1 h-4 w-px bg-zinc-700" />

      <Popover.Root>
        <Popover.Trigger asChild>
          <button
            type="button"
            title="Color"
            aria-label="Color"
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
          >
            <Paintbrush className="h-3.5 w-3.5" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            sideOffset={8}
            className="z-50 rounded-lg border border-zinc-700 bg-[#1e1f22] p-2.5 text-zinc-100 shadow-2xl outline-none"
          >
            <div className="mb-1.5 text-[11px] font-medium text-zinc-400">
              Color
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => updateElement(elementId, { color })}
                  aria-label={`Set color ${color}`}
                  className="h-6 w-6 rounded border border-zinc-600 transition hover:scale-110"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <button
        type="button"
        title="Crop"
        aria-label="Crop"
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
      >
        <Crop className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Flip"
        aria-label="Flip"
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
      >
        <FlipHorizontal2 className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Transparency"
        aria-label="Transparency"
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
      >
        <Checkerboard className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Copy style"
        aria-label="Copy style"
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
      >
        <Brush className="h-3.5 w-3.5" />
      </button>

      <div className="mx-1 h-4 w-px bg-zinc-700" />

      <button
        type="button"
        title="Reset"
        aria-label="Reset"
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Lock"
        aria-label="Lock"
        onClick={() => toggleLock(elementId)}
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
      >
        <Lock className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Duplicate"
        aria-label="Duplicate"
        onClick={() => duplicateElement(elementId)}
        className="flex h-7 w-7 items-center justify-center rounded hover:bg-zinc-800 hover:text-white"
      >
        <CopyPlus className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="Delete"
        aria-label="Delete"
        onClick={() => deleteElement(elementId)}
        className="flex h-7 w-7 items-center justify-center rounded text-zinc-300 hover:bg-red-500/20 hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export interface QuickActionPillProps {
  elementId: string;
  className?: string;
}

export function QuickActionPill({
  elementId,
  className = "",
}: QuickActionPillProps) {
  const { duplicateElement, deleteElement, toggleLock } = useEditorStore();

  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full border border-zinc-800 bg-[#1e1f22] px-1.5 py-1 text-zinc-200 shadow-xl ${className}`}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => duplicateElement(elementId)}
        title="Duplicate"
        aria-label="Duplicate"
        className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-zinc-800 hover:text-white"
      >
        <CopyPlus className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => toggleLock(elementId)}
        title="Lock"
        aria-label="Lock"
        className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-zinc-800 hover:text-white"
      >
        <Lock className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => deleteElement(elementId)}
        title="Delete"
        aria-label="Delete"
        className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-red-500/20 hover:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        title="More actions"
        aria-label="More actions"
        className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-zinc-800 hover:text-white"
      >
        <MoreHorizontal className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export interface ElementContextMenuProps {
  elementId: string;
  children: React.ReactNode;
}

const menuItemClass =
  "flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-xs text-zinc-200 outline-none transition data-[highlighted]:bg-zinc-800 data-[highlighted]:text-white";

export function ElementContextMenu({
  elementId,
  children,
}: ElementContextMenuProps) {
  const {
    duplicateElement,
    deleteElement,
    toggleLock,
    changeLayerOrder,
    alignElement,
    downloadElement,
  } = useEditorStore();

  const layerItems: { label: string; direction: LayerDirection }[] = [
    { label: "Bring to front", direction: "front" },
    { label: "Bring forward", direction: "forward" },
    { label: "Send backward", direction: "backward" },
    { label: "Send to back", direction: "back" },
  ];

  const alignItems: { label: string; alignment: ElementAlignment }[] = [
    { label: "Align left", alignment: "left" },
    { label: "Center horizontally", alignment: "center" },
    { label: "Align right", alignment: "right" },
    { label: "Align top", alignment: "top" },
    { label: "Center vertically", alignment: "middle" },
    { label: "Align bottom", alignment: "bottom" },
  ];

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content className="z-50 min-w-[230px] rounded-lg border border-zinc-800 bg-[#1e1f22] p-1.5 text-zinc-100 shadow-2xl outline-none">
          <ContextMenu.Item className={menuItemClass}>
            <Copy className="h-3.5 w-3.5 text-zinc-400" />
            <span>Copy</span>
            <ShortcutBadge>Ctrl+C</ShortcutBadge>
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass}>
            <Brush className="h-3.5 w-3.5 text-zinc-400" />
            <span>Copy style</span>
            <ShortcutBadge>Ctrl+Alt+C</ShortcutBadge>
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass}>
            <Clipboard className="h-3.5 w-3.5 text-zinc-400" />
            <span>Paste</span>
            <ShortcutBadge>Ctrl+V</ShortcutBadge>
          </ContextMenu.Item>
          <ContextMenu.Item
            className={menuItemClass}
            onSelect={() => duplicateElement(elementId)}
          >
            <CopyPlus className="h-3.5 w-3.5 text-zinc-400" />
            <span>Duplicate</span>
            <ShortcutBadge>Ctrl+D</ShortcutBadge>
          </ContextMenu.Item>
          <ContextMenu.Item
            className={`${menuItemClass} text-red-400 data-[highlighted]:bg-red-500/15 data-[highlighted]:text-red-300`}
            onSelect={() => deleteElement(elementId)}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
            <ShortcutBadge>Del</ShortcutBadge>
          </ContextMenu.Item>

          <ContextMenu.Separator className="my-1 h-px bg-zinc-800" />

          {/* Layer submenu */}
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className={menuItemClass}>
              <Layers className="h-3.5 w-3.5 text-zinc-400" />
              <span>Layer</span>
              <span className="ml-auto text-[10px] text-zinc-500">▸</span>
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent
                sideOffset={6}
                className="z-50 min-w-[170px] rounded-lg border border-zinc-800 bg-[#1e1f22] p-1.5 text-zinc-100 shadow-2xl outline-none"
              >
                {layerItems.map((item) => (
                  <ContextMenu.Item
                    key={item.direction}
                    className={menuItemClass}
                    onSelect={() => changeLayerOrder(elementId, item.direction)}
                  >
                    {item.label}
                  </ContextMenu.Item>
                ))}
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          {/* Align submenu */}
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger className={menuItemClass}>
              <AlignHorizontalSpaceAround className="h-3.5 w-3.5 text-zinc-400" />
              <span>Align to page</span>
              <span className="ml-auto text-[10px] text-zinc-500">▸</span>
            </ContextMenu.SubTrigger>
            <ContextMenu.Portal>
              <ContextMenu.SubContent
                sideOffset={6}
                className="z-50 min-w-[180px] rounded-lg border border-zinc-800 bg-[#1e1f22] p-1.5 text-zinc-100 shadow-2xl outline-none"
              >
                {alignItems.map((item) => (
                  <ContextMenu.Item
                    key={item.alignment}
                    className={menuItemClass}
                    onSelect={() => alignElement(elementId, item.alignment)}
                  >
                    {item.label}
                  </ContextMenu.Item>
                ))}
              </ContextMenu.SubContent>
            </ContextMenu.Portal>
          </ContextMenu.Sub>

          <ContextMenu.Item className={menuItemClass}>
            <MoveHorizontal className="h-3.5 w-3.5 text-zinc-400" />
            <span>Position</span>
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass}>
            <Hexagon className="h-3.5 w-3.5 text-zinc-400" />
            <span>Set as background</span>
          </ContextMenu.Item>

          <ContextMenu.Separator className="my-1 h-px bg-zinc-800" />

          <ContextMenu.Item className={menuItemClass}>
            <MessageSquarePlus className="h-3.5 w-3.5 text-zinc-400" />
            <span>Comment</span>
          </ContextMenu.Item>
          <ContextMenu.Item
            className={menuItemClass}
            onSelect={() => toggleLock(elementId)}
          >
            <Lock className="h-3.5 w-3.5 text-zinc-400" />
            <span>Lock / Unlock</span>
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass}>
            <Link2 className="h-3.5 w-3.5 text-zinc-400" />
            <span>Link</span>
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass}>
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            <span>Show timing</span>
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass}>
            <PersonStanding className="h-3.5 w-3.5 text-zinc-400" />
            <span>Alternative text</span>
          </ContextMenu.Item>

          <ContextMenu.Separator className="my-1 h-px bg-zinc-800" />

          <ContextMenu.Item
            className={menuItemClass}
            onSelect={() => downloadElement(elementId)}
          >
            <Download className="h-3.5 w-3.5 text-zinc-400" />
            <span>Download selection</span>
            <Crown className="ml-auto h-3.5 w-3.5 text-amber-400" />
          </ContextMenu.Item>
          <ContextMenu.Item className={menuItemClass}>
            <Info className="h-3.5 w-3.5 text-zinc-400" />
            <span>Info</span>
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
