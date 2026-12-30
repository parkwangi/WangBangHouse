'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  List,
  Lock,
} from 'lucide-react';

import type {
  HouseholdLedgerPageData,
  LedgerCategoryOptions,
  LedgerEntry,
  LedgerSummary,
} from '@repo/api/household/ledger/types';
import { Button } from '@repo/ui/components/button';
import { Calendar } from '@repo/ui/components/calendar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card';
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group';
import { cn } from '@repo/ui/lib/utils';

import { BudgetUsage } from './budget-usage';
import { LedgerEntryDialog } from './ledger-entry-dialog';
import { LedgerEntryTable } from './ledger-entry-table';

const weekdayLabels = ['일', '월', '화', '수', '목', '금', '토'];
type LedgerView = 'calendar' | 'list';
type CalendarDayButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  day: { date: Date };
  children?: ReactNode;
};

interface HouseholdLedgerPageProps {
  title?: string;
  onLock?: () => void;
  onMonth?: (month: string) => void;
  limit: number | null | undefined;
  data: HouseholdLedgerPageData;
  setupError: string | null;
}

export function HouseholdLedgerPage({
  data,
  title = '공동 가계부',
  onLock,
  onMonth,
  limit,
  setupError,
}: HouseholdLedgerPageProps) {
  const router = useRouter();
  function showMonth(month: string) {
    if (onMonth) onMonth(month);
    else router.push(`/ledger/shared?month=${month}`);
  }
  const [view, setView] = useState<LedgerView>('calendar');
  const [selectedDate, setSelectedDate] = useState(() =>
    getInitialSelectedDate(data),
  );
  const entriesByDate = useMemo(
    () => groupEntriesByDate(data.entries),
    [data.entries],
  );
  const selectedEntries = entriesByDate.get(selectedDate) ?? [];

  return (
    <main className="p-4 md:p-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-muted-foreground text-sm">Household Ledger</p>
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="text-muted-foreground text-sm">
              {onLock
                ? '5분간 사용하지 않거나 페이지를 나가면 잠깁니다.'
                : '날짜별 수입과 지출을 달력에서 한눈에 확인합니다.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onLock && (
              <Button variant="outline" onClick={onLock}>
                <Lock />
                잠그기
              </Button>
            )}
            <LedgerEntryDialog
              key={selectedDate}
              defaultOccurredOn={selectedDate}
              categoryOptions={data.categoryOptions}
              disabled={Boolean(setupError)}
            />
          </div>
        </section>

        {setupError ? (
          <Card>
            <CardHeader>
              <CardTitle>로컬 저장소를 확인해주세요</CardTitle>
              <CardDescription>{setupError}</CardDescription>
            </CardHeader>
          </Card>
        ) : null}

        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              aria-label="이전 달"
              onClick={() => {
                showMonth(getAdjacentMonth(data.month, -1));
              }}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <h3 className="min-w-28 text-center text-lg font-semibold">
              {formatMonth(data.month)}
            </h3>
            <Button
              variant="outline"
              size="icon"
              aria-label="다음 달"
              onClick={() => {
                showMonth(getAdjacentMonth(data.month, 1));
              }}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(value) => {
              if (value === 'calendar' || value === 'list') setView(value);
            }}
            aria-label="가계부 보기 방식"
          >
            <ToggleGroupItem value="calendar" variant="outline">
              <CalendarDays aria-hidden="true" />
              달력
            </ToggleGroupItem>
            <ToggleGroupItem value="list" variant="outline">
              <List aria-hidden="true" />
              목록
            </ToggleGroupItem>
          </ToggleGroup>
        </section>

        <SummaryGrid summary={data.summary} />
        {!setupError && (
          <BudgetUsage
            personal={Boolean(onLock)}
            limit={limit}
            spent={data.summary.expenseAmount}
          />
        )}

        {view === 'calendar' ? (
          <section className="flex flex-col gap-4">
            <Card className="gap-4 py-5">
              <CardHeader className="px-4 sm:px-5">
                <CardTitle>월간 내역</CardTitle>
                <CardDescription>
                  날짜를 선택하면 해당 날짜의 상세 내역을 볼 수 있습니다.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-2 sm:px-5">
                <Calendar
                  mode="single"
                  fixedWeeks
                  month={parseMonth(data.month)}
                  selected={parseDateKey(selectedDate)}
                  onMonthChange={(date) => {
                    showMonth(formatMonthKey(date));
                  }}
                  onDayClick={(date) => {
                    const dateKey = formatDateKey(date);
                    if (dateKey.startsWith(`${data.month}-`))
                      setSelectedDate(dateKey);
                  }}
                  formatters={{
                    formatCaption: () => formatMonth(data.month),
                    formatWeekdayName: (date) =>
                      weekdayLabels[date.getDay()] ?? '',
                  }}
                  className="w-full p-0"
                  classNames={{
                    root: 'w-full',
                    months: 'w-full',
                    month: 'w-full gap-3',
                    month_caption: 'hidden',
                    nav: 'hidden',
                    month_grid: 'w-full table-fixed',
                    weekday: 'h-8 text-xs sm:text-sm',
                    week: 'flex w-full',
                    day: 'border-border -ml-px -mt-px h-20 flex-1 border sm:h-28 lg:h-32',
                    day_button:
                      '!flex h-full w-full !flex-col !items-start !justify-start gap-1 rounded-none p-1.5 text-left font-normal sm:p-2',
                    selected:
                      '!bg-accent !text-foreground !ring-2 !ring-inset !ring-primary hover:!bg-accent hover:!text-foreground focus:!bg-accent focus:!text-foreground',
                  }}
                  components={{
                    DayButton: (props) => (
                      <LedgerCalendarDayButton
                        {...props}
                        entriesByDate={entriesByDate}
                      />
                    ),
                  }}
                />
              </CardContent>
            </Card>
            <SelectedDateTableCard
              date={selectedDate}
              entries={selectedEntries}
              summary={summarizeEntries(selectedEntries)}
              categoryOptions={data.categoryOptions}
            />
          </section>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>월간 전체 내역</CardTitle>
              <CardDescription>
                {formatEntryCount(data.entries.length)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.entries.length === 0 ? (
                <p className="text-muted-foreground py-10 text-center text-sm">
                  이 달에 기록된 내역이 없습니다.
                </p>
              ) : (
                <LedgerEntryTable
                  entries={data.entries}
                  defaultOccurredOn={selectedDate}
                  categoryOptions={data.categoryOptions}
                  showDate
                />
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}

function LedgerCalendarDayButton({
  day,
  children,
  entriesByDate,
  className,
  ...props
}: CalendarDayButtonProps & { entriesByDate: Map<string, LedgerEntry[]> }) {
  const summary = summarizeEntries(
    entriesByDate.get(formatDateKey(day.date)) ?? [],
  );
  return (
    <button
      data-slot="ledger-calendar-day"
      type="button"
      className={cn(className)}
      {...props}
    >
      <span>{children}</span>
      {summary.incomeAmount > 0 ? (
        <span className="text-positive max-w-full truncate text-[10px] font-semibold tabular-nums sm:text-xs">
          +{formatCompactCurrency(summary.incomeAmount)}
        </span>
      ) : null}
      {summary.expenseAmount > 0 ? (
        <span className="text-negative max-w-full truncate text-[10px] font-semibold tabular-nums sm:text-xs">
          -{formatCompactCurrency(summary.expenseAmount)}
        </span>
      ) : null}
    </button>
  );
}

function SelectedDateTableCard({
  date,
  entries,
  summary,
  categoryOptions,
}: {
  date: string;
  entries: LedgerEntry[];
  summary: LedgerSummary;
  categoryOptions: LedgerCategoryOptions;
}) {
  return (
    <Card data-slot="ledger-selected-date">
      <CardHeader>
        <CardTitle>{formatFullDate(date)}</CardTitle>
        <CardDescription>{formatEntryCount(entries.length)}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="border-positive/20 bg-positive/10 rounded-lg border p-3">
            <p className="text-positive">수입</p>
            <p className="text-positive font-semibold tabular-nums">
              {formatCurrency(summary.incomeAmount)}
            </p>
          </div>
          <div className="border-negative/20 bg-negative/10 rounded-lg border p-3">
            <p className="text-negative">지출</p>
            <p className="text-negative font-semibold tabular-nums">
              {formatCurrency(summary.expenseAmount)}
            </p>
          </div>
        </div>
        {entries.length === 0 ? (
          <p className="text-muted-foreground py-5 text-center text-sm">
            이 날짜에 기록된 내역이 없습니다.
          </p>
        ) : (
          <LedgerEntryTable
            entries={entries}
            defaultOccurredOn={date}
            categoryOptions={categoryOptions}
            showDate={false}
          />
        )}
      </CardContent>
    </Card>
  );
}

function SummaryGrid({ summary }: { summary: LedgerSummary }) {
  const metrics = [
    {
      label: '수입',
      value: summary.incomeAmount,
      className: 'border-positive/20 bg-positive/5 text-positive',
    },
    {
      label: '지출',
      value: summary.expenseAmount,
      className: 'border-negative/20 bg-negative/5 text-negative',
    },
    {
      label: '잔액',
      value: summary.balanceAmount,
      className: getBalanceClass(summary.balanceAmount),
    },
  ];
  return (
    <section className="grid gap-3 sm:grid-cols-3">
      {metrics.map((metric) => (
        <Card key={metric.label} className={cn('gap-3 py-5', metric.className)}>
          <CardHeader>
            <CardDescription className="text-current/75">
              {metric.label}
            </CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {formatCurrency(metric.value)}
            </CardTitle>
          </CardHeader>
        </Card>
      ))}
    </section>
  );
}

function getBalanceClass(amount: number) {
  if (amount > 0) return 'border-positive/20 bg-positive/5 text-positive';
  if (amount < 0) return 'border-negative/20 bg-negative/5 text-negative';
  return undefined;
}
function groupEntriesByDate(entries: LedgerEntry[]) {
  const groups = new Map<string, LedgerEntry[]>();
  for (const entry of entries)
    groups.set(entry.occurredOn, [
      ...(groups.get(entry.occurredOn) ?? []),
      entry,
    ]);
  return groups;
}
function summarizeEntries(entries: LedgerEntry[]): LedgerSummary {
  const incomeAmount = entries.reduce(
    (sum, entry) => sum + (entry.type === 'income' ? entry.amount : 0),
    0,
  );
  const expenseAmount = entries.reduce(
    (sum, entry) => sum + (entry.type === 'expense' ? entry.amount : 0),
    0,
  );
  return {
    incomeAmount,
    expenseAmount,
    balanceAmount: incomeAmount - expenseAmount,
  };
}
function getInitialSelectedDate(data: HouseholdLedgerPageData) {
  const today = new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Asia/Seoul',
  });
  if (today.startsWith(`${data.month}-`)) return today;
  return data.entries[0]?.occurredOn ?? `${data.month}-01`;
}
function getAdjacentMonth(month: string, offset: number) {
  const [year, monthNumber] = month.split('-').map(Number);
  return formatMonthKey(
    new Date(year ?? 0, (monthNumber ?? 1) - 1 + offset, 1),
  );
}
function parseMonth(month: string) {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(year ?? 0, (monthNumber ?? 1) - 1, 1);
}
function parseDateKey(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1);
}
function formatMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
function formatDateKey(date: Date) {
  return `${formatMonthKey(date)}-${String(date.getDate()).padStart(2, '0')}`;
}
function formatMonth(month: string) {
  const [year, monthNumber] = month.split('-');
  return `${year}년 ${Number(monthNumber)}월`;
}
function formatFullDate(date: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'Asia/Seoul',
  }).format(new Date(`${date}T00:00:00+09:00`));
}
function formatCurrency(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`;
}
function formatCompactCurrency(amount: number) {
  return new Intl.NumberFormat('ko-KR', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount);
}
function formatEntryCount(count: number) {
  return count === 0
    ? '기록된 내역 없음'
    : `${count.toLocaleString('ko-KR')}개의 내역`;
}
