'use client';

import React, { useState } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminMobileHeader } from './AdminMobileHeader';
import { AdminBottomNav } from './AdminBottomNav';

interface AdminShellProps {
  title?: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  showCreateButton?: boolean;
  children: React.ReactNode;
}

export function AdminShell({
  title,
  subtitle,
  rightAction,
  showCreateButton = true,
  children,
}: AdminShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-full min-h-[100dvh] w-full min-w-0 flex-1 overflow-hidden bg-[#070b14]">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminMobileHeader
          title={title}
          subtitle={subtitle}
          onOpenMenu={() => setMobileOpen(true)}
          rightAction={rightAction}
          showCreateButton={showCreateButton}
        />

        <main className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden pb-20 md:pb-6">
          {children}
        </main>

        <AdminBottomNav onOpenMenu={() => setMobileOpen(true)} />
      </div>
    </div>
  );
}
