"use client";

import React from "react";
import { Rnd } from "react-rnd";
import {
  useEditorStore,
  type CanvasElement,
} from "@/features/editor/store/useEditorStore";

function CornerHandles() {
  return (
    <>
      <span className="pointer-events-none absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full border-2 border-indigo-500 bg-white shadow-sm" />
      <span className="pointer-events-none absolute -right-1.5 -top-1.5 h-3 w-3 rounded-full border-2 border-indigo-500 bg-white shadow-sm" />
      <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-full border-2 border-indigo-500 bg-white shadow-sm" />
      <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-3 w-3 rounded-full border-2 border-indigo-500 bg-white shadow-sm" />
    </>
  );
}

function renderElementContent(element: CanvasElement) {
  if (element.type === "text") {
    return (
      <div
        className="flex h-full w-full select-none items-center overflow-hidden whitespace-pre-wrap break-words px-1 leading-tight"
        style={{
          fontSize: `${element.fontSize ?? 24}px`,
          fontWeight: element.fontWeight ?? 500,
          color: element.color ?? "#111827",
          textAlign: element.textAlign ?? "left",
        }}
      >
        <span className="w-full">{element.text ?? "Text"}</span>
      </div>
    );
  }

  if (element.type === "image") {
    return (
      <img
        src={element.src}
        alt={element.alt ?? "Canvas image"}
        draggable={false}
        className="h-full w-full select-none object-cover"
      />
    );
  }

  return (
    <div
      className="h-full w-full"
      style={{
        backgroundColor: element.fill ?? "#6366f1",
        borderRadius: `${element.borderRadius ?? 0}px`,
      }}
    />
  );
}

export function WorkspaceCanvas() {
  const {
    pages,
    activePageId,
    selectedElementId,
    zoom,
    showGrid,
    selectElement,
    updateElement,
  } = useEditorStore();

  const activePage = pages.find((p) => p.id === activePageId) ?? pages[0];
  const scale = zoom / 100;

  if (!activePage) return null;

  return (
    <div
      className="flex flex-1 items-center justify-center overflow-auto bg-[#111214] p-10"
      onMouseDown={() => selectElement(null)}
    >
      {/* Scaled Artboard */}
      <div
        className="relative shrink-0 shadow-2xl transition-transform duration-150"
        style={{
          width: `${activePage.width}px`,
          height: `${activePage.height}px`,
          backgroundColor: activePage.background,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          backgroundImage: showGrid
            ? "linear-gradient(to right, rgba(99,102,241,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.12) 1px, transparent 1px)"
            : undefined,
          backgroundSize: showGrid ? "24px 24px" : undefined,
        }}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            selectElement(null);
          }
        }}
      >
        {activePage.elements.map((element) => {
          const isSelected = selectedElementId === element.id;
          return (
            <Rnd
              key={element.id}
              size={{ width: element.width, height: element.height }}
              position={{ x: element.x, y: element.y }}
              bounds="parent"
              scale={scale}
              onMouseDown={(e: React.MouseEvent) => {
                e.stopPropagation();
                selectElement(element.id);
              }}
              onDragStop={(_e, d) => {
                updateElement(activePage.id, element.id, {
                  x: Math.round(d.x),
                  y: Math.round(d.y),
                });
              }}
              onResizeStop={(_e, _direction, ref, _delta, position) => {
                updateElement(activePage.id, element.id, {
                  width: Math.round(parseFloat(ref.style.width)),
                  height: Math.round(parseFloat(ref.style.height)),
                  x: Math.round(position.x),
                  y: Math.round(position.y),
                });
              }}
              className={`group cursor-move ${
                isSelected ? "ring-2 ring-indigo-500" : "hover:ring-1 hover:ring-indigo-400/60"
              }`}
            >
              <div className="relative h-full w-full">
                {renderElementContent(element)}
                {isSelected && <CornerHandles />}
              </div>
            </Rnd>
          );
        })}
      </div>
    </div>
  );
}
