'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  House,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

import { LedgerLinks } from './ledger-links';
import { SettingsLinks } from './settings-links';

export function AppSidebar({
  collapsed,
  onCollapsedChange,
}: {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      className={[
        'border-border bg-background hidden h-dvh shrink-0 flex-col border-r transition-[width] duration-200 md:flex',
        collapsed ? 'w-16' : 'w-60',
      ].join(' ')}
    >
      <div className="border-border flex h-16 items-center border-b px-3">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <div className="bg-primary text-primary-foreground flex size-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold">
            WB
          </div>
          {collapsed ? null : (
            <span className="truncate text-sm font-semibold">Wang Bang</span>
          )}
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        <SidebarLink
          item={{ title: '홈', href: '/', icon: House }}
          active={pathname === '/'}
          collapsed={collapsed}
        />
        <div className="my-2 border-y py-2">
          {!collapsed && (
            <p className="text-muted-foreground px-3 py-2 text-xs font-semibold">
              가계부
            </p>
          )}
          <LedgerLinks collapsed={collapsed} />
        </div>
        <SidebarLink
          item={{ title: '일정', href: '/calendar', icon: CalendarDays }}
          active={pathname === '/calendar'}
          collapsed={collapsed}
        />
        <div className="mt-2 border-t pt-2">
          {!collapsed && (
            <p className="text-muted-foreground px-3 py-2 text-xs font-semibold">
              설정
            </p>
          )}
          <SettingsLinks collapsed={collapsed} />
        </div>
      </nav>

      <div className="border-border border-t p-3">
        <button
          type="button"
          className="text-muted-foreground hover:bg-accent hover:text-accent-foreground flex size-10 items-center justify-center rounded-md"
          onClick={() => {
            onCollapsedChange(!collapsed);
          }}
          title={collapsed ? '사이드바 펼치기' : '사이드바 접기'}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="size-4" aria-hidden="true" />
          )}
          <span className="sr-only">
            {collapsed ? '사이드바 펼치기' : '사이드바 접기'}
          </span>
        </button>
      </div>
    </aside>
  );
}

function SidebarLink({
  item,
  active,
  collapsed,
}: {
  item: { title: string; href: string; icon: React.ElementType };
  active: boolean;
  collapsed: boolean;
}) {
  return (
    <Link
      href={item.href}
      className={[
        'flex h-10 items-center gap-3 rounded-md px-3 font-medium transition-colors',
        collapsed ? 'justify-center' : 'justify-start',
        'text-sm',
        active
          ? 'bg-accent text-accent-foreground'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
      ].join(' ')}
      aria-label={item.title}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? item.title : undefined}
    >
      <item.icon className="size-4 shrink-0" aria-hidden="true" />
      {collapsed ? null : <span className="truncate">{item.title}</span>}
    </Link>
  );
}
