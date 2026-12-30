'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { House } from 'lucide-react';

import { useHousehold } from './household';

const routeLabels: Record<string, { section?: string; title: string }> = {
  '/': { title: '홈' },
  '/ledger/shared': { section: '가계부', title: '공동 가계부' },
  '/settings/general': { section: '설정', title: '기본 설정' },
  '/settings/budget': { section: '설정', title: '월예산' },
  '/calendar': { section: 'Household', title: '일정' },
};

export function AppHeader() {
  const pathname = usePathname();
  const people = useHousehold();
  const owner =
    pathname === '/ledger/wang'
      ? 'wang'
      : pathname === '/ledger/yena'
        ? 'yena'
        : null;
  const current = owner
    ? { section: '가계부', title: `${people[owner].name} 가계부` }
    : (routeLabels[pathname] ?? { title: 'Wang Bang' });

  return (
    <header className="border-border bg-background flex h-16 shrink-0 items-center justify-between border-b px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          href="/"
          className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-md md:hidden"
          aria-label="홈"
        >
          <House className="size-4" aria-hidden="true" />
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
