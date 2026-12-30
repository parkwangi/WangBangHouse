import Link from 'next/link';
import { ArrowRight, CalendarDays, Wallet } from 'lucide-react';

import type { HouseholdScheduleItem } from '@repo/api/household/calendar/types';
import { Card } from '@repo/ui/components/card';
import { cn } from '@repo/ui/lib/utils';

import { getBudget } from '~/application/household/budget';
import { getUpcomingSchedules } from '~/application/household/calendar';
import { getLedgerPageData } from '~/application/household/ledger';
import { budgetUsage, sharedLimit, won } from '~/lib/budget';
import { LedgerLinks } from './_components/ledger-links';
import { scheduleOwners } from './calendar/_components/schedule-owners';

export default async function HomePage() {
  const now = new Date();
  const timeZone = 'Asia/Seoul';
  const today = now.toLocaleDateString('sv-SE', { timeZone });
  const time = now.toLocaleTimeString('sv-SE', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  });
  const month = today.slice(0, 7);
  const [shared, budget, schedules] = await Promise.all([
    getLedgerPageData(month).catch(() => null),
    getBudget().catch(() => undefined),
    getUpcomingSchedules(today, time).catch(() => null),
  ]);
  const limit = budget ? sharedLimit(budget) : null;
  const usage =
    shared && limit !== null
      ? budgetUsage(limit, shared.summary.expenseAmount)
      : null;

  return (
    <main className="grid w-full gap-4 p-4 md:gap-5 md:p-6">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr] lg:gap-5">
        <Card className="min-w-0 gap-5 p-5 tabular-nums sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-semibold">
              <Wallet className="size-4" />
              {Number(month.slice(5))}월 공동생활비
            </h2>
            <Link
              className="text-muted-foreground hover:text-foreground text-xs font-medium"
              href="/settings/budget"
            >
              월예산 설정
            </Link>
          </div>
          {!shared ? (
            <p className="text-sm">공동 가계부를 불러오지 못했습니다.</p>
          ) : (
            <>
              {usage && limit !== null ? (
                <div>
                  <p className="text-muted-foreground text-sm">
                    {usage.remaining < 0 ? '초과 금액' : '남은 예산'}
                  </p>
                  <p
                    className={cn(
                      'mt-1 text-3xl font-semibold tracking-tight break-all',
                      usage.remaining < 0 && 'text-negative',
                    )}
                  >
                    {won(Math.abs(usage.remaining))}
                  </p>
                  <div className="bg-muted mt-4 h-2 overflow-hidden rounded-full">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        usage.remaining < 0
                          ? 'bg-negative'
                          : 'bg-budget-shared',
                      )}
                      style={{
                        width: `${Math.min(100, usage.percent ?? (usage.remaining < 0 ? 100 : 0))}%`,
                      }}
                    />
                  </div>
                  <div className="text-muted-foreground mt-2 flex flex-wrap justify-between gap-1 text-xs">
                    <span>월예산 {won(limit)}</span>
                    {usage.percent !== null && (
                      <span>{usage.percent}% 사용</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  {budget === undefined
                    ? '월예산을 불러오지 못했습니다.'
                    : '월예산을 설정하면 남은 생활비를 볼 수 있어요.'}
                </p>
              )}
              <dl className="mt-auto grid grid-cols-2 gap-4 border-t pt-4">
                <div>
                  <dt className="text-muted-foreground text-sm">공동 수입</dt>
                  <dd className="text-positive mt-1 font-semibold break-all sm:text-lg">
                    {won(shared.summary.incomeAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-sm">공동 지출</dt>
                  <dd className="text-negative mt-1 font-semibold break-all sm:text-lg">
                    {won(shared.summary.expenseAmount)}
                  </dd>
                </div>
              </dl>
            </>
          )}
        </Card>
        <Card className="min-w-0 gap-4 p-5 sm:p-6">
          <h2>
            <Link
              href="/calendar"
              className="flex items-center gap-2 font-semibold"
            >
              <CalendarDays className="size-4" />
              다가오는 일정
              <ArrowRight className="ml-auto size-4" />
            </Link>
          </h2>
          {!schedules?.length ? (
            <p className="text-muted-foreground my-auto py-5 text-center text-sm">
              {schedules
                ? '예정된 일정이 없어요.'
                : '일정을 불러오지 못했습니다.'}
            </p>
          ) : (
            <ul className="divide-y">
              {schedules.map((item) => (
                <UpcomingItem key={item.id} item={item} today={today} />
              ))}
            </ul>
          )}
        </Card>
      </div>
      <nav aria-label="가계부 바로가기">
        <LedgerLinks className="bg-card grid gap-1 rounded-md border p-2 shadow-sm lg:grid-cols-3 lg:gap-3 lg:[&_svg:last-child]:ml-0 lg:[&>a]:justify-center" />
      </nav>
    </main>
  );
}

function UpcomingItem({
  item,
  today,
}: {
  item: HouseholdScheduleItem;
  today: string;
}) {
  const owner = scheduleOwners[item.owner];
  const date = item.scheduledOn < today ? today : item.scheduledOn;
  const ongoing = item.scheduledOn < today;
  const range = item.endsOn && item.endsOn !== item.scheduledOn;
  const label = ongoing ? '진행 중' : date === today ? '오늘' : shortDate(date);
  return (
    <li>
      <Link
        href={`/calendar?date=${date}`}
        className="hover:bg-muted/60 flex items-center gap-3 py-3"
      >
        <span className="w-16 shrink-0 text-sm font-medium tabular-nums">
          {label}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{item.title}</p>
          <p className="text-muted-foreground mt-0.5 text-xs tabular-nums">
            {range && item.endsOn
              ? `${shortDate(item.scheduledOn)} ~ ${shortDate(item.endsOn)}`
              : item.startTime
                ? [item.startTime, item.endTime].filter(Boolean).join(' – ')
                : '하루 종일'}
          </p>
        </div>
        <span
          className={cn(
            'shrink-0 rounded-md px-2 py-1 text-xs font-medium',
            owner.style,
          )}
        >
          {owner.label}
        </span>
      </Link>
    </li>
  );
}

function shortDate(date: string) {
  return `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;
}
