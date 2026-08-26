'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Archive,
  CalendarDays,
  ClipboardList,
  Files,
  Heart,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  Settings,
  Store,
  WalletCards,
} from 'lucide-react';

const weddingMenuItems = [
  { title: 'Dashboard', href: '/wedding/dashboard', icon: LayoutDashboard },
  { title: 'Plan', href: '/wedding/plan', icon: ClipboardList },
  { title: 'Budget', href: '/wedding/budget', icon: WalletCards },
  { title: 'Vendors', href: '/wedding/vendors', icon: Store },
  { title: 'Documents', href: '/wedding/documents', icon: Files },
];

const menuItems = [
  { title: '가계부', href: '/ledger', icon: ReceiptText },
  { title: '일정', href: '/calendar', icon: CalendarDays },
  { title: 'Wedding', href: '/wedding', icon: Heart },
  { title: 'Archive', href: '/archive', icon: Archive },
  { title: 'Settings', href: '/settings', icon: Settings },
];

export function AppSidebar({
  collapsed,
  onCollapsedChange,
}: {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}) {
  const pathname = usePathname();
  const weddingActive = pathname.startsWith('/wedding');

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
        {menuItems.map((item) => {
          const active =
            item.href === '/'
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <div key={item.href} className="space-y-1">
              <SidebarLink item={item} active={active} collapsed={collapsed} />
              {item.href === '/wedding' && weddingActive && !collapsed ? (
                <div className="border-border ml-5 flex flex-col gap-1 border-l pl-3">
                  {weddingMenuItems.map((child) => (
                    <SidebarLink
                      key={child.href}
                      item={child}
                      active={pathname === child.href}
                      nested
                    />
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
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
  nested = false,
  collapsed = false,
}: {
  item: { title: string; href: string; icon: React.ElementType };
  active: boolean;
  nested?: boolean;
  collapsed?: boolean;
}) {
  return (
    <Link
      href={item.href}
      className={[
        'flex h-10 items-center gap-3 rounded-md px-3 font-medium transition-colors',
        collapsed ? 'justify-center' : 'justify-start',
        nested ? 'text-[13px]' : 'text-sm',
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
