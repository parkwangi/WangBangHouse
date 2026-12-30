'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  ChevronDown,
  House,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  Settings,
} from 'lucide-react';

import { cn } from '@repo/ui/lib/utils';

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
        <SidebarGroup
          id="sidebar-ledger"
          title="가계부"
          icon={ReceiptText}
          active={pathname.startsWith('/ledger/')}
          collapsed={collapsed}
        >
          <LedgerLinks collapsed={collapsed} />
        </SidebarGroup>
        <SidebarLink
          item={{ title: '일정', href: '/calendar', icon: CalendarDays }}
          active={pathname === '/calendar'}
          collapsed={collapsed}
        />
        <SidebarGroup
          id="sidebar-settings"
          title="설정"
          icon={Settings}
          active={pathname.startsWith('/settings/')}
          collapsed={collapsed}
        >
          <SettingsLinks collapsed={collapsed} />
        </SidebarGroup>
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

function SidebarGroup({
  id,
  title,
  icon: Icon,
  active,
  collapsed,
  children,
}: {
  id: string;
  title: string;
  icon: React.ElementType;
  active: boolean;
  collapsed: boolean;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div>
      {!collapsed && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          className={cn(
            'text-muted-foreground hover:bg-accent hover:text-accent-foreground flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors',
            active && !expanded && 'bg-accent text-accent-foreground',
          )}
          onClick={() => {
            setExpanded((open) => !open);
          }}
        >
          <Icon className="size-4" aria-hidden="true" />
          {title}
          <ChevronDown
            aria-hidden="true"
            className={cn(
              'ml-auto size-4 motion-safe:transition-transform',
              !expanded && '-rotate-90',
            )}
          />
        </button>
      )}
      <div
        id={id}
        hidden={!collapsed && !expanded}
        className={cn(!collapsed && 'mt-1 ml-5 border-l pl-2')}
      >
        {children}
      </div>
    </div>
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
