"use client";

import React from "react";
import { Plus } from "lucide-react";
import { useEditorStore } from "@/features/editor/store/useEditorStore";

export function BottomPageStrip() {
  const { pages, activePageId, setActivePage, addPage } = useEditorStore();

  return (
    <div className="flex max-w-md items-center gap-2 overflow-x-auto px-2 py-1">
      {pages.map((page, index) => {
        const isActive = page.id === activePageId;
        return (
          <button
            key={page.id}
            type="button"
            onClick={() => setActivePage(page.id)}
            title={page.name}
            aria-label={`Select ${page.name}`}
            aria-pressed={isActive}
            className={`relative flex h-7 w-12 shrink-0 items-center justify-center rounded-sm text-[10px] font-medium transition ${
              isActive
                ? "ring-2 ring-white ring-offset-1 ring-offset-[#18191b]"
                : "border border-zinc-700 opacity-75 hover:opacity-100"
            }`}
            style={{ backgroundColor: page.background, color: "#1e293b" }}
          >
            {index + 1}
          </button>
        );
      })}

      <button
        type="button"
        onClick={addPage}
        aria-label="Add Page"
        title="Add Page"
        className="flex h-7 shrink-0 items-center gap-1 rounded-sm border border-dashed border-zinc-600 px-2 text-[11px] font-medium text-zinc-300 transition hover:border-zinc-400 hover:bg-zinc-800 hover:text-white"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>Add Page</span>
      </button>
    </div>
  );
}
