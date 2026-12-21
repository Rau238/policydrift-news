"use client";

import React from "react";
import { Grid3X3, Maximize2, Minimize2 } from "lucide-react";
import { useEditorStore } from "@/features/editor/store/useEditorStore";

export function BottomRightControls() {
  const {
    pages,
    activePageId,
    zoom,
    showGrid,
    isFullscreen,
    setZoom,
    toggleGrid,
    toggleFullscreen,
  } = useEditorStore();

  const activeIndex = Math.max(
    1,
    pages.findIndex((p) => p.id === activePageId) + 1
  );

  const handleFullscreenClick = () => {
    toggleFullscreen();
    if (typeof document !== "undefined") {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }
  };

  return (
    <div className="flex items-center gap-3 text-xs text-zinc-300">
      {/* Zoom slider + percentage */}
      <div className="hidden items-center gap-2 sm:flex">
        <input
          type="range"
          min={25}
          max={250}
          step={5}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom level"
          className="h-1 w-20 cursor-pointer accent-indigo-500"
        />
        <span className="w-10 text-right font-medium tabular-nums">
          {zoom}%
        </span>
      </div>

      {/* Pages X/Y indicator */}
      <span className="whitespace-nowrap text-zinc-400 tabular-nums">
        Pages {activeIndex}/{pages.length}
      </span>

      {/* Grid toggle */}
      <button
        type="button"
        onClick={toggleGrid}
        aria-label="Toggle grid"
        aria-pressed={showGrid}
        title="Toggle grid"
        className={`rounded-md p-1.5 transition ${
          showGrid
            ? "bg-indigo-600/30 text-indigo-300"
            : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
        }`}
      >
        <Grid3X3 className="h-3.5 w-3.5" />
      </button>

      {/* Fullscreen toggle */}
      <button
        type="button"
        onClick={handleFullscreenClick}
        aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
        className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
      >
        {isFullscreen ? (
          <Minimize2 className="h-3.5 w-3.5" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}
