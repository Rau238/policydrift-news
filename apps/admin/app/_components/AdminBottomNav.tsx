'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Newspaper,
  PlusCircle,
  Radio,
  Menu,
} from 'lucide-react';

interface AdminBottomNavProps {
  onOpenMenu: () => void;
}

export function AdminBottomNav({ onOpenMenu }: AdminBottomNavProps) {
  const pathname = usePathname();

  const items = [
    {
      label: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      active: pathname === '/dashboard',
    },
    {
      label: 'Articles',
      href: '/articles',
      icon: Newspaper,
      active: pathname === '/articles' || pathname === '/',
    },
    {
      label: 'Create',
      href: '/create',
      icon: PlusCircle,
      active: pathname === '/create',
    },
    {
      label: 'Sources',
      href: '/sources',
      icon: Radio,
      active: pathname === '/sources',
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-slate-800/90 bg-[#090d16]/95 px-1 py-1.5 backdrop-blur-md md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition active:scale-95 ${
              item.active
                ? 'bg-teal-500/15 text-teal-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon size={18} strokeWidth={item.active ? 2.4 : 2} />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-semibold text-slate-400 transition hover:text-slate-200 active:scale-95"
      >
        <Menu size={18} />
        <span>More</span>
      </button>
    </nav>
  );
}
