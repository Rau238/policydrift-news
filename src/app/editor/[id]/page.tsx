import React from "react";
import { TopBar } from "@/features/editor/components/TopBar";
import { LeftSidebar } from "@/features/editor/components/LeftSidebar";
import { WorkspaceCanvas } from "@/features/editor/components/WorkspaceCanvas";
import { BottomUtilityBar } from "@/features/editor/components/BottomUtilityBar";

interface EditorPageProps {
  params: {
    id: string;
  };
}

export default function EditorPage({ params }: EditorPageProps) {
  const { id } = params;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-zinc-900 text-zinc-100">
      {/* Studio Chrome TopBar */}
      <TopBar projectId={id} />

      {/* Workspace Body */}
      <div className="flex min-h-0 flex-1">
        {/* Left Icon Sidebar + Collapsible Secondary Drawer */}
        <LeftSidebar />

        {/* Main Canvas Viewport */}
        <main className="flex flex-1 flex-col overflow-hidden bg-[#111214]">
          <WorkspaceCanvas />

          {/* Bottom Utility Bar */}
          <BottomUtilityBar />
        </main>
      </div>
    </div>
  );
}
