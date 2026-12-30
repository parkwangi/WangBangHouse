'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Settings, Wallet } from 'lucide-react';

import { cn } from '@repo/ui/lib/utils';

const items = [
  { title: '기본 설정', href: '/settings/general', icon: Settings },
  { title: '월예산', href: '/settings/budget', icon: Wallet },
];

export function SettingsLinks({
  collapsed = false,
  onSelect,
}: {
  collapsed?: boolean;
  onSelect?: () => void;
}) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onSelect}
            aria-label={item.title}
            title={collapsed ? item.title : undefined}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'hover:bg-accent hover:text-accent-foreground flex min-h-12 items-center gap-3 rounded-md px-3 text-sm font-medium md:min-h-10',
              collapsed && 'justify-center',
              active
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground',
            )}
          >
            <item.icon className="size-4 shrink-0" aria-hidden="true" />
            {!collapsed && item.title}
          </Link>
        );
      })}
    </div>
  );
}
