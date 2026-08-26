'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart } from 'lucide-react';

const routeLabels: Record<string, { section?: string; title: string }> = {
  '/': { title: 'Home' },
  '/ledger': { section: 'Household', title: '가계부' },
  '/calendar': { section: 'Household', title: '일정' },
  '/wedding': { title: 'Wedding' },
  '/wedding/dashboard': { section: 'Wedding', title: 'Dashboard' },
  '/wedding/plan': { section: 'Wedding', title: 'Plan' },
  '/wedding/budget': { section: 'Wedding', title: 'Budget' },
  '/wedding/vendors': { section: 'Wedding', title: 'Vendors' },
  '/wedding/documents': { section: 'Wedding', title: 'Documents' },
  '/archive': { title: 'Archive' },
  '/settings': { title: 'Settings' },
};

export function AppHeader() {
  const pathname = usePathname();
  const current = routeLabels[pathname] ?? { title: 'Wang Bang' };

  return (
    <header className="border-border bg-background flex h-16 shrink-0 items-center justify-between border-b px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/ledger"
          className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-md md:hidden"
          aria-label="가계부"
        >
          <Heart className="size-4" aria-hidden="true" />
        </Link>
        <div className="min-w-0">
          {current.section ? (
            <p className="text-muted-foreground truncate text-xs">
              {current.section}
            </p>
          ) : null}
          <h1 className="truncate text-lg font-semibold">{current.title}</h1>
        </div>
      </div>
      <p className="text-muted-foreground hidden text-sm sm:block">
        Wang Bang House
      </p>
    </header>
  );
}
