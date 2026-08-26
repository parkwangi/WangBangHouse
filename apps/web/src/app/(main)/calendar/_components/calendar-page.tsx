'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import type {
  HouseholdCalendarPageData,
  HouseholdScheduleItem,
} from '@repo/api/household/calendar/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import { Calendar } from '@repo/ui/components/calendar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card';
import { cn } from '@repo/ui/lib/utils';

import { DeleteScheduleItemDialog } from './delete-schedule-item-dialog';
import { ScheduleItemDialog } from './schedule-item-dialog';

const weekdayLabels = ['일', '월', '화', '수', '목', '금', '토'];
type CalendarDayButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  day: { date: Date };
  children?: ReactNode;
};

export function HouseholdCalendarPage({
  data,
  holidays,
  setupError,
}: {
  data: HouseholdCalendarPageData;
  holidays: { date: string; name: string }[];
  setupError: string | null;
}) {
  const [selectedDate, setSelectedDate] = useState(() =>
    getInitialSelectedDate(data),
  );
  const itemsByDate = useMemo(() => groupItemsByDate(data.items), [data.items]);
  const holidaysByDate = useMemo(
    () => new Map(holidays.map((holiday) => [holiday.date, holiday])),
    [holidays],
  );
  const selectedItems = itemsByDate.get(selectedDate) ?? [];

  return (
    <main className="p-4 md:p-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-muted-foreground text-sm">Household Calendar</p>
            <h2 className="text-2xl font-semibold tracking-tight">일정</h2>
            <p className="text-muted-foreground text-sm">
              가족의 약속과 생활 일정을 날짜별로 관리합니다.
            </p>
          </div>
          <ScheduleItemDialog
            key={selectedDate}
            defaultScheduledOn={selectedDate}
            categoryOptions={data.categoryOptions}
            disabled={Boolean(setupError)}
          />
        </section>

        {setupError ? (
          <Card>
            <CardHeader>
              <CardTitle>로컬 저장소를 확인해주세요</CardTitle>
              <CardDescription>{setupError}</CardDescription>
            </CardHeader>
          </Card>
        ) : null}

        <section className="flex items-center justify-center gap-3">
          <Button asChild variant="outline" size="icon">
            <Link
              href={`/calendar?month=${getAdjacentMonth(data.month, -1)}`}
              aria-label="이전 달"
            >
              <ChevronLeft aria-hidden="true" />
            </Link>
          </Button>
          <h3 className="min-w-28 text-center text-lg font-semibold">
            {formatMonth(data.month)}
          </h3>
          <Button asChild variant="outline" size="icon">
            <Link
              href={`/calendar?month=${getAdjacentMonth(data.month, 1)}`}
              aria-label="다음 달"
            >
              <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
        </section>

        <section className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="gap-4 py-5">
            <CardHeader className="px-4 sm:px-5">
              <CardTitle>월간 일정</CardTitle>
              <CardDescription>
                {data.items.length === 0
                  ? '등록된 일정 없음'
                  : `${data.items.length.toLocaleString('ko-KR')}개의 일정`}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-2 sm:px-5">
              <Calendar
                mode="single"
                fixedWeeks
                month={parseMonth(data.month)}
                selected={parseDateKey(selectedDate)}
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
                  weekday:
                    'h-8 text-xs first:text-calendar-holiday last:text-calendar-saturday sm:text-sm',
                  week: 'flex w-full',
                  day: 'border-border -ml-px -mt-px h-24 flex-1 border sm:h-28 lg:h-32',
                  day_button:
                    '!flex h-full w-full !flex-col !items-start !justify-start gap-1 rounded-none p-1.5 text-left font-normal sm:p-2',
                  selected:
                    '!bg-accent !text-foreground !ring-2 !ring-inset !ring-primary hover:!bg-accent hover:!text-foreground focus:!bg-accent focus:!text-foreground',
                }}
                components={{
                  DayButton: (props) => (
                    <ScheduleCalendarDayButton
                      {...props}
                      itemsByDate={itemsByDate}
                      holidaysByDate={holidaysByDate}
                    />
                  ),
                }}
              />
            </CardContent>
          </Card>
          <SelectedDateCard
            date={selectedDate}
            items={selectedItems}
            categoryOptions={data.categoryOptions}
          />
        </section>
      </div>
    </main>
  );
}

function ScheduleCalendarDayButton({
  day,
  children,
  itemsByDate,
  holidaysByDate,
  className,
  ...props
}: CalendarDayButtonProps & {
  itemsByDate: Map<string, HouseholdScheduleItem[]>;
  holidaysByDate: Map<string, { date: string; name: string }>;
}) {
  const dateKey = formatDateKey(day.date);
  const items = itemsByDate.get(dateKey) ?? [];
  const holiday = holidaysByDate.get(dateKey);
  const dayOfWeek = day.date.getDay();
  return (
    <button
      data-slot="schedule-calendar-day"
      type="button"
      className={cn(className)}
      {...props}
    >
      <span
        className={cn(
          holiday || dayOfWeek === 0
            ? 'text-calendar-holiday font-semibold'
            : dayOfWeek === 6
              ? 'text-calendar-saturday font-semibold'
              : undefined,
        )}
      >
        {children}
      </span>
      {holiday ? (
        <span className="text-calendar-holiday block w-full truncate text-[10px] font-medium sm:text-xs">
          {holiday.name}
        </span>
      ) : null}
      {items.length > 0 ? (
        <span className="flex w-full flex-col gap-1 overflow-hidden">
          {items.slice(0, 2).map((item) => (
            <span
              key={item.id}
              className="bg-primary/10 text-foreground block w-full truncate rounded-sm px-1 py-0.5 text-[10px] font-medium sm:text-xs"
            >
              {item.startTime ? `${item.startTime} ` : ''}
              {item.title}
            </span>
          ))}
          {items.length > 2 ? (
            <span className="text-muted-foreground text-[10px] sm:text-xs">
              +{items.length - 2}
            </span>
          ) : null}
        </span>
      ) : null}
    </button>
  );
}

function SelectedDateCard({
  date,
  items,
  categoryOptions,
}: {
  date: string;
  items: HouseholdScheduleItem[];
  categoryOptions: string[];
}) {
  return (
    <Card className="self-start" data-slot="schedule-selected-date">
      <CardHeader>
        <CardTitle>{formatFullDate(date)}</CardTitle>
        <CardDescription>
          {items.length === 0
            ? '등록된 일정 없음'
            : `${items.length.toLocaleString('ko-KR')}개의 일정`}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {items.length === 0 ? (
          <p className="text-muted-foreground py-5 text-center text-sm">
            이 날짜에 등록된 일정이 없습니다.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="border-border flex flex-col gap-2 rounded-lg border p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="mb-1 flex items-center gap-2">
                    <Badge variant="secondary">{item.category}</Badge>
                    {item.startTime ? (
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {formatTimeRange(item)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-xs">
                        종일
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  {item.memo ? (
                    <p className="text-muted-foreground mt-1 text-xs">
                      {item.memo}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="flex justify-end">
                <ScheduleItemDialog
                  item={item}
                  defaultScheduledOn={date}
                  categoryOptions={categoryOptions}
                />
                <DeleteScheduleItemDialog item={item} />
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}

function groupItemsByDate(items: HouseholdScheduleItem[]) {
  const groups = new Map<string, HouseholdScheduleItem[]>();
  for (const item of items)
    groups.set(item.scheduledOn, [
      ...(groups.get(item.scheduledOn) ?? []),
      item,
    ]);
  return groups;
}
function getInitialSelectedDate(data: HouseholdCalendarPageData) {
  const today = new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Asia/Seoul',
  });
  if (today.startsWith(`${data.month}-`)) return today;
  return data.items[0]?.scheduledOn ?? `${data.month}-01`;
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
function formatTimeRange(item: HouseholdScheduleItem) {
  return item.endTime
    ? `${item.startTime}–${item.endTime}`
    : (item.startTime ?? '종일');
}
