'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, House, ReceiptText, Settings } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@repo/ui/components/dialog';
import { cn } from '@repo/ui/lib/utils';

import { LedgerLinks } from './ledger-links';
import { SettingsLinks } from './settings-links';

const items = [
  { title: '홈', href: '/', icon: House },
  { title: '가계부', href: '/ledger', icon: ReceiptText },
  { title: '일정', href: '/calendar', icon: CalendarDays },
  { title: '설정', href: '/settings', icon: Settings },
];

export function MobileNavigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <nav className="border-border bg-background fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t md:hidden">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        const className = cn(
          'flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-medium',
          active
            ? 'text-primary'
            : 'text-muted-foreground hover:text-foreground',
        );
        const content = (
          <>
            <item.icon className="size-5" aria-hidden="true" />
            <span>{item.title}</span>
          </>
        );
        if (item.href === '/ledger' || item.href === '/settings') {
          const ledger = item.href === '/ledger';
          const Links = ledger ? LedgerLinks : SettingsLinks;
          return (
            <Dialog
              key={item.href}
              open={open === item.href}
              onOpenChange={(next) => {
                setOpen(next ? item.href : null);
              }}
            >
              <DialogTrigger asChild>
                <button className={className} type="button">
                  {content}
                </button>
              </DialogTrigger>
              <DialogContent className="inset-x-0 top-auto bottom-0 mx-auto w-full translate-0 rounded-t-2xl rounded-b-none p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <DialogHeader>
                  <DialogTitle>{ledger ? '가계부 선택' : '설정'}</DialogTitle>
                  <DialogDescription>
                    {ledger
                      ? '개인 가계부는 비밀번호로 보호됩니다.'
                      : '변경할 설정을 선택하세요.'}
                  </DialogDescription>
                </DialogHeader>
                <Links
                  onSelect={() => {
                    setOpen(null);
                  }}
                />
              </DialogContent>
            </Dialog>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            className={className}
            aria-current={active ? 'page' : undefined}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
