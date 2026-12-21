"use client";

import React from "react";
import {
  FileText,
  Maximize2,
  Pencil,
  Undo2,
  Redo2,
  Share2,
  Sparkles,
  ChevronDown,
  Download,
  Copy,
  Save,
  FolderOpen,
  Trash2,
  Crown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TopBarProps {
  projectId: string;
  projectTitle?: string;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onShare?: () => void;
  onTitleChange?: (title: string) => void;
}

export function TopBar({
  projectId,
  projectTitle = "Untitled Design",
  canUndo = true,
  canRedo = false,
  onUndo,
  onRedo,
  onShare,
  onTitleChange,
}: TopBarProps) {
  return (
    <header className="flex h-14 w-full shrink-0 items-center justify-between bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 px-3 text-white shadow-sm">
      {/* Left: Menus + Undo/Redo */}
      <div className="flex items-center gap-1">
        {/* File Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-white hover:bg-white/15 hover:text-white"
            >
              <FileText className="h-4 w-4" />
              <span>File</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem>
              <Save className="mr-2 h-4 w-4" />
              Save
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Copy className="mr-2 h-4 w-4" />
              Make a copy
            </DropdownMenuItem>
            <DropdownMenuItem>
              <FolderOpen className="mr-2 h-4 w-4" />
              Open project
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Download className="mr-2 h-4 w-4" />
              Download
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600 focus:text-red-600">
              <Trash2 className="mr-2 h-4 w-4" />
              Move to trash
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Resize Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-white hover:bg-white/15 hover:text-white"
            >
              <Maximize2 className="h-4 w-4" />
              <span>Resize</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem>Instagram Post (1080 × 1080)</DropdownMenuItem>
            <DropdownMenuItem>Instagram Story (1080 × 1920)</DropdownMenuItem>
            <DropdownMenuItem>Presentation (1920 × 1080)</DropdownMenuItem>
            <DropdownMenuItem>YouTube Thumbnail (1280 × 720)</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Custom dimensions…</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Editing Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-white hover:bg-white/15 hover:text-white"
            >
              <Pencil className="h-4 w-4" />
              <span>Editing</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuItem>Editing</DropdownMenuItem>
            <DropdownMenuItem>Commenting</DropdownMenuItem>
            <DropdownMenuItem>Viewing</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="mx-2 h-5 w-px bg-white/25" aria-hidden="true" />

        {/* Undo / Redo */}
        <Button
          variant="ghost"
          size="icon"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          className="h-8 w-8 text-white hover:bg-white/15 hover:text-white disabled:opacity-40"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          className="h-8 w-8 text-white hover:bg-white/15 hover:text-white disabled:opacity-40"
        >
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Center: Project Title */}
      <div className="hidden max-w-xs flex-1 items-center justify-center px-4 md:flex">
        <input
          type="text"
          defaultValue={projectTitle}
          onChange={(e) => onTitleChange?.(e.target.value)}
          aria-label="Project title"
          title={`Project ID: ${projectId}`}
          className="w-full rounded-md bg-transparent px-2 py-1 text-center text-sm font-medium text-white placeholder:text-white/70 hover:bg-white/10 focus:bg-white/15 focus:outline-none focus:ring-1 focus:ring-white/40"
        />
      </div>

      {/* Right: Trial Badge + Share Button */}
      <div className="flex items-center gap-2">
        <span className="hidden items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm sm:inline-flex">
          <Crown className="h-3.5 w-3.5 text-amber-300" />
          Trial
        </span>
        <Button
          variant="secondary"
          size="sm"
          onClick={onShare}
          className="gap-1.5 bg-white font-semibold text-zinc-900 hover:bg-white/90"
        >
          <Share2 className="h-4 w-4" />
          <span>Share</span>
        </Button>
      </div>
    </header>
  );
}
