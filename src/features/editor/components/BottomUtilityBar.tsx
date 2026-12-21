"use client";

import React from "react";
import { StickyNote, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BottomPageStrip } from "@/features/editor/components/BottomPageStrip";
import { BottomRightControls } from "@/features/editor/components/BottomRightControls";

interface BottomUtilityBarProps {
  onNotesClick?: () => void;
  onTimerClick?: () => void;
}

export function BottomUtilityBar({
  onNotesClick,
  onTimerClick,
}: BottomUtilityBarProps) {
  return (
    <footer className="flex h-11 w-full shrink-0 items-center justify-between gap-2 border-t border-zinc-800 bg-[#18191b] px-3 text-zinc-300">
      {/* Left: Notes & Timer Triggers */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onNotesClick}
          className="h-7 gap-1.5 px-2 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          <StickyNote className="h-3.5 w-3.5" />
          <span>Notes</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onTimerClick}
          className="h-7 gap-1.5 px-2 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          <Timer className="h-3.5 w-3.5" />
          <span>Timer</span>
        </Button>
      </div>

      {/* Center: Mini Page Previews */}
      <BottomPageStrip />

      {/* Right: Zoom, Page Count, Grid & Fullscreen */}
      <BottomRightControls />
    </footer>
  );
}
