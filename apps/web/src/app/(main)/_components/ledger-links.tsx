'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Users } from 'lucide-react';

import { cn } from '@repo/ui/lib/utils';

import { useHousehold } from './household';

export function LedgerLinks({
  collapsed = false,
  onSelect,
}: {
  collapsed?: boolean;
  onSelect?: () => void;
}) {
  const pathname = usePathname();
  const settings = useHousehold();
  return (
    <div className="flex flex-col gap-1">
      {(['shared', 'wang', 'yena'] as const).map((owner) => {
        const href = `/ledger/${owner}`;
        const person = owner === 'shared' ? null : settings[owner];
        const title = person ? `${person.name} 가계부` : '공동 가계부';
        return (
          <Link
            key={owner}
            href={href}
            prefetch={false}
            onClick={onSelect}
            aria-label={title}
            title={collapsed ? title : undefined}
            aria-current={pathname === href ? 'page' : undefined}
            className={cn(
              'hover:bg-accent flex min-h-12 items-center gap-3 rounded-md px-3 text-sm font-medium md:min-h-10',
              collapsed && 'justify-center',
              pathname === href && 'bg-accent text-accent-foreground',
            )}
          >
            {person ? (
              <span
                className="size-3.5 shrink-0 rounded-full border"
                style={{ backgroundColor: person.color }}
              />
            ) : (
              <Users className="size-4 shrink-0" />
            )}
            {!collapsed && (
              <>
                <span className="truncate">{title}</span>
                {person && (
                  <Lock className="text-muted-foreground ml-auto size-3.5 shrink-0" />
                )}
              </>
            )}
          </Link>
        );
      })}
    </div>
  );
}
