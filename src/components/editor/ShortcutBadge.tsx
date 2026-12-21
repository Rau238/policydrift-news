'use client';

import React from 'react';

export interface ShortcutBadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function ShortcutBadge({ children, className = '' }: ShortcutBadgeProps) {
  return (
    <kbd
      className={`ml-4 inline-flex items-center rounded border border-zinc-700/60 bg-zinc-800/90 px-1.5 py-0.5 font-sans text-[11px] font-medium tracking-wide text-zinc-400 ${className}`}
    >
      {children}
    </kbd>
  );
}
