'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ClipboardList,
  Files,
  LayoutDashboard,
  Store,
  WalletCards,
} from 'lucide-react';

const items = [
  { title: '홈', href: '/wedding/dashboard', icon: LayoutDashboard },
  { title: '일정', href: '/wedding/plan', icon: ClipboardList },
  { title: '예산', href: '/wedding/budget', icon: WalletCards },
  { title: '업체', href: '/wedding/vendors', icon: Store },
  { title: '문서', href: '/wedding/documents', icon: Files },
];

export function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav className="border-border bg-background fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-5 border-t md:hidden">
      {items.map((item) => {
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              active
                ? 'text-primary flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-medium'
                : 'text-muted-foreground hover:text-foreground flex min-w-0 flex-col items-center justify-center gap-1 text-[11px]'
            }
            aria-current={active ? 'page' : undefined}
          >
            <item.icon className="size-5" aria-hidden="true" />
            <span className="truncate">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}
