"use client";

import React, { useState } from "react";
import {
  Sparkles,
  LayoutTemplate,
  Shapes,
  Type,
  Palette,
  Upload,
  Wrench,
  FolderKanban,
  Grid2X2,
  BarChart3,
  Mic,
  Captions,
  X,
  Search,
} from "lucide-react";

export type SidebarTabId =
  | "cora"
  | "templates"
  | "elements"
  | "text"
  | "brand"
  | "uploads"
  | "tools"
  | "projects"
  | "apps"
  | "charts"
  | "ai-voice"
  | "captions";

interface NavItem {
  id: SidebarTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  hasDrawer?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "cora", label: "Cora", icon: Sparkles },
  { id: "templates", label: "Templates", icon: LayoutTemplate, hasDrawer: true },
  { id: "elements", label: "Elements", icon: Shapes, hasDrawer: true },
  { id: "text", label: "Text", icon: Type, hasDrawer: true },
  { id: "brand", label: "Brand", icon: Palette },
  { id: "uploads", label: "Uploads", icon: Upload },
  { id: "tools", label: "Tools", icon: Wrench },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "apps", label: "Apps", icon: Grid2X2 },
  { id: "charts", label: "Charts", icon: BarChart3 },
  { id: "ai-voice", label: "AI Voice", icon: Mic },
  { id: "captions", label: "Captions", icon: Captions },
];

const DRAWER_TABS: SidebarTabId[] = ["templates", "elements", "text"];

export function LeftSidebar() {
  const [activeTab, setActiveTab] = useState<SidebarTabId | null>("templates");

  const isDrawerOpen = activeTab !== null && DRAWER_TABS.includes(activeTab);

  const handleTabClick = (id: SidebarTabId) => {
    setActiveTab((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex h-full shrink-0">
      {/* Primary Icon Rail */}
      <aside
        aria-label="Editor navigation"
        className="flex h-full w-20 flex-col items-center gap-1 overflow-y-auto border-r border-zinc-800 bg-[#18191b] py-2"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.id)}
              aria-pressed={isActive}
              className={`flex w-16 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 transition-colors ${
                isActive
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-center text-[10px] font-medium leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Collapsible Secondary Drawer (Templates / Text / Elements) */}
      {isDrawerOpen && (
        <section
          aria-label={`${activeTab} panel`}
          className="flex h-full w-72 flex-col border-r border-zinc-800 bg-[#252627] text-zinc-100"
        >
          <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
            <h2 className="text-sm font-semibold capitalize">{activeTab}</h2>
            <button
              type="button"
              onClick={() => setActiveTab(null)}
              aria-label="Close panel"
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                type="search"
                placeholder={`Search ${activeTab}...`}
                className="w-full rounded-md border border-zinc-700 bg-zinc-900 py-2 pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 pb-4">
            {activeTab === "templates" && (
              <div className="grid grid-cols-2 gap-2.5">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="group flex aspect-[4/5] flex-col items-center justify-center rounded-md border border-zinc-700 bg-zinc-800/80 p-2 text-xs text-zinc-400 transition hover:border-blue-500 hover:text-white"
                  >
                    <span>Template {idx + 1}</span>
                  </button>
                ))}
              </div>
            )}

            {activeTab === "elements" && (
              <div className="grid grid-cols-3 gap-2">
                {["Square", "Circle", "Triangle", "Line", "Arrow", "Star"].map(
                  (shape) => (
                    <button
                      key={shape}
                      type="button"
                      className="flex aspect-square items-center justify-center rounded-md border border-zinc-700 bg-zinc-800/80 text-[11px] text-zinc-300 transition hover:border-blue-500 hover:text-white"
                    >
                      {shape}
                    </button>
                  )
                )}
              </div>
            )}

            {activeTab === "text" && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  className="w-full rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  Add a text box
                </button>
                <button
                  type="button"
                  className="w-full rounded-md border border-zinc-700 bg-zinc-800/80 px-3 py-3 text-left text-lg font-bold text-white transition hover:border-zinc-500"
                >
                  Add a heading
                </button>
                <button
                  type="button"
                  className="w-full rounded-md border border-zinc-700 bg-zinc-800/80 px-3 py-2.5 text-left text-sm font-semibold text-zinc-200 transition hover:border-zinc-500"
                >
                  Add a subheading
                </button>
                <button
                  type="button"
                  className="w-full rounded-md border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-left text-xs text-zinc-300 transition hover:border-zinc-500"
                >
                  Add a little bit of body text
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
