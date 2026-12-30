'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Lock, Users } from 'lucide-react';

import { cn } from '@repo/ui/lib/utils';

import { household } from './household';
import { LedgerAvatar } from './ledger-avatar';

export function LedgerLinks({
  className,
  collapsed = false,
  onSelect,
}: {
  className?: string;
  collapsed?: boolean;
  onSelect?: () => void;
}) {
  const pathname = usePathname();
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {(['shared', 'wang', 'yena'] as const).map((owner) => {
        const href = `/ledger/${owner}`;
        const person = owner === 'shared' ? null : household[owner];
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
            {owner === 'shared' ? (
              <Users className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <LedgerAvatar owner={owner} />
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
