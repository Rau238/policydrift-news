'use client';

import React from 'react';
import Link from 'next/link';
import { Menu, Plus, Sparkles } from 'lucide-react';
import { BrandMark } from '@newsfree365/ui/components/BrandMark';

interface AdminMobileHeaderProps {
  title?: string;
  subtitle?: string;
  onOpenMenu: () => void;
  rightAction?: React.ReactNode;
  showCreateButton?: boolean;
}

export function AdminMobileHeader({
  title,
  subtitle,
  onOpenMenu,
  rightAction,
  showCreateButton = true,
}: AdminMobileHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#090d16]/95 px-3 py-2.5 backdrop-blur-md md:hidden">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/90 text-slate-200 transition hover:border-teal-500/40 hover:bg-slate-800 active:scale-95"
        >
          <Menu size={20} />
        </button>

        {title ? (
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold tracking-tight text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="truncate text-[11px] font-medium text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
        ) : (
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500/20 to-cyan-500/10 ring-1 ring-teal-500/30">
              <BrandMark className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight text-white">
                NewsFree365
              </span>
              <span className="block truncate text-[10px] font-medium uppercase tracking-wider text-teal-400">
                Admin Desk
              </span>
            </div>
          </Link>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {rightAction}
        {showCreateButton && (
          <Link
            href="/create"
            aria-label="Create new article"
            className="flex h-9 items-center gap-1 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-3 text-xs font-bold text-slate-950 shadow-sm shadow-teal-500/20 transition hover:brightness-110 active:scale-95"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>New</span>
          </Link>
        )}
      </div>
    </header>
  );
}
