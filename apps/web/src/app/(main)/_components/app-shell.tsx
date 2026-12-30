'use client';

import { useState } from 'react';

import { AppHeader } from './app-header';
import { AppSidebar } from './app-sidebar';
import { MobileNavigation } from './mobile-navigation';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="bg-muted/20 flex h-dvh overflow-hidden">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />
        <div className="min-h-0 flex-1 overflow-y-auto pb-16 md:pb-0">
          {children}
        </div>
      </div>
      <MobileNavigation />
    </div>
  );
}
