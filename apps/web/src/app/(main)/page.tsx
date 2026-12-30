import Link from 'next/link';
import { ArrowRight, CalendarDays } from 'lucide-react';

import { Card } from '@repo/ui/components/card';

import { getBudget } from '~/application/household/budget';
import { getLedgerPageData } from '~/application/household/ledger';
import { sharedLimit, won } from '~/lib/budget';
import { ledgerMonth } from '~/lib/ledger';
import { LedgerLinks } from './_components/ledger-links';
import { BudgetUsage } from './ledger/_components/budget-usage';

export default async function HomePage() {
  const month = ledgerMonth();
  const [shared, limit] = await Promise.all([
    getLedgerPageData(month).catch(() => null),
    getBudget()
      .then((budget) => (budget ? sharedLimit(budget) : null))
      .catch(() => undefined),
  ]);
  return (
    <main className="mx-auto grid max-w-5xl gap-5 p-4 md:p-6">
      <h2 className="text-2xl font-semibold tracking-tight">
        {month.slice(0, 4)}년 {Number(month.slice(5))}월 우리 집
      </h2>
      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid gap-4">
          <Card className="gap-4 p-5">
            <Link
              href="/ledger/shared"
              className="flex items-center justify-between font-semibold"
            >
              공동 가계부 <ArrowRight className="size-4" />
            </Link>
            {shared ? (
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-muted-foreground text-sm">수입</dt>
                  <dd className="text-positive mt-1 text-lg font-semibold break-all">
                    {won(shared.summary.incomeAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">지출</dt>
                  <dd className="text-negative mt-1 text-lg font-semibold break-all">
                    {won(shared.summary.expenseAmount)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p>공동 가계부를 불러오지 못했습니다.</p>
            )}
          </Card>
          {shared && (
            <BudgetUsage limit={limit} spent={shared.summary.expenseAmount} />
          )}
        </div>
        <div className="grid gap-4">
          <Card className="gap-2 p-4">
            <h3 className="px-3 font-semibold">가계부 선택</h3>
            <LedgerLinks />
          </Card>
          <Link
            className="bg-card hover:bg-accent flex items-center gap-3 rounded-xl border p-5 font-medium shadow-sm"
            href="/calendar"
          >
            <CalendarDays className="size-5" />
            일정 보기
            <ArrowRight className="ml-auto size-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
