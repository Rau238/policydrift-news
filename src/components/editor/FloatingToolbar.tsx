'use client';

import React from 'react';
import {
  Pencil,
  RefreshCw,
  SlidersHorizontal,
  Crop,
  FlipHorizontal2,
  Sparkles,
  Move,
  Palette,
} from 'lucide-react';
import { useEditorStore, type CanvasElement } from '../../store/useEditorStore';

export interface FloatingToolbarProps {
  element?: CanvasElement | null;
  onAction?: (action: string, element: CanvasElement) => void;
  className?: string;
}

const BUTTON_CLASS =
  'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-700/80 hover:text-white focus:outline-none focus-visible:ring-1 focus-visible:ring-violet-500 disabled:opacity-40';

const DIVIDER_CLASS = 'h-4 w-px bg-zinc-700';

export function FloatingToolbar({
  element: propElement,
  onAction,
  className = '',
}: FloatingToolbarProps) {
  const pages = useEditorStore((s) => s.pages);
  const currentPageIndex = useEditorStore((s) => s.currentPageIndex);
  const selectedElementId = useEditorStore((s) => s.selectedElementId);
  const updateElement = useEditorStore((s) => s.updateElement);
  const saveSnapshot = useEditorStore((s) => s.saveSnapshot);

  const currentPage = pages[currentPageIndex];
  const element =
    propElement ??
    currentPage?.elements.find((el) => el.id === selectedElementId) ??
    null;

  if (!element) return null;

  const emit = (action: string) => {
    onAction?.(action, element);
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    saveSnapshot();
    updateElement(element.id, { color: e.target.value });
    emit('color');
  };

  const handleOpacityCycle = () => {
    saveSnapshot();
    const next = element.opacity <= 0.25 ? 1 : Number((element.opacity - 0.25).toFixed(2));
    updateElement(element.id, { opacity: next });
    emit('opacity');
  };

  const handleFlip = () => {
    saveSnapshot();
    updateElement(element.id, { rotation: (element.rotation + 180) % 360 });
    emit('flip');
  };

  return (
    <div
      role="toolbar"
      aria-label="Element formatting toolbar"
      className={`inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-[#1e1f22] px-3 py-1.5 text-zinc-100 shadow-xl ${className}`}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => emit('edit')}
        disabled={element.locked}
      >
        <Pencil className="h-3.5 w-3.5" />
        <span>Edit</span>
      </button>

      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => emit('replace')}
        disabled={element.locked}
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Replace</span>
      </button>

      <span className={DIVIDER_CLASS} aria-hidden="true" />

      <label
        className={`${BUTTON_CLASS} cursor-pointer`}
        title="Color"
      >
        <span
          className="h-4 w-4 rounded-full border border-zinc-500"
          style={{ backgroundColor: element.color ?? '#3b82f6' }}
        />
        <input
          type="color"
          value={element.color ?? '#3b82f6'}
          onChange={handleColorChange}
          disabled={element.locked}
          className="sr-only"
          aria-label="Pick element color"
        />
      </label>

      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={handleOpacityCycle}
        disabled={element.locked}
        title={`Line / Opacity (${Math.round(element.opacity * 100)}%)`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Opacity</span>
      </button>

      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => emit('crop')}
        disabled={element.locked}
      >
        <Crop className="h-3.5 w-3.5" />
        <span>Crop</span>
      </button>

      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={handleFlip}
        disabled={element.locked}
      >
        <FlipHorizontal2 className="h-3.5 w-3.5" />
        <span>Flip</span>
      </button>

      <span className={DIVIDER_CLASS} aria-hidden="true" />

      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => emit('animate')}
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>Animate</span>
      </button>

      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => emit('position')}
      >
        <Move className="h-3.5 w-3.5" />
        <span>Position</span>
      </button>

      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={() => emit('style')}
      >
        <Palette className="h-3.5 w-3.5" />
        <span>Style</span>
      </button>
    </div>
  );
}
