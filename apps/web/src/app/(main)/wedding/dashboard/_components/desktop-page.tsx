import { CalendarClock, CircleAlert, WalletCards } from 'lucide-react';

import type { WeddingDashboardData } from '@repo/api/wedding/dashboard/types';
import { formatShortDate } from '@repo/api/wedding/shared/date';
import { Alert, AlertDescription, AlertTitle } from '@repo/ui/components/alert';
import { Badge } from '@repo/ui/components/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@repo/ui/components/empty';

import { WeddingOverview } from './wedding-overview';

interface DashboardDesktopPageProps {
  data: WeddingDashboardData;
  setupError: string | null;
}

export function DashboardDesktopPage({
  data,
  setupError,
}: DashboardDesktopPageProps) {
  return (
    <main data-slot="wedding-dashboard-page" className="p-4 md:p-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <div>
          <h1 className="font-semibold">결혼 준비 현황</h1>
          <p className="text-muted-foreground text-sm">
            다가오는 일정과 아직 지급하지 않은 금액을 한눈에 확인합니다.
          </p>
        </div>

        {setupError ? <SetupNotice message={setupError} /> : null}

        {!setupError ? <WeddingOverview data={data} /> : null}

        <section className="grid gap-3 sm:grid-cols-3">
          <Metric
            label="총 계약"
            value={`${formatCurrency(data.totalContractedAmount)}원`}
          />
          <Metric
            label="지급 완료"
            value={`${formatCurrency(data.totalPaidAmount)}원`}
          />
          <Metric
            label="남은 금액"
            value={`${formatCurrency(data.remainingAmount)}원`}
          />
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>다가오는 일정</CardTitle>
              <CardDescription>결혼 준비 일정의 D-day입니다.</CardDescription>
            </CardHeader>
            <CardContent>
              {data.upcomingScheduleItems.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {data.upcomingScheduleItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-muted/40 flex items-start justify-between gap-3 rounded-md p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.title}</p>
                        <p className="text-muted-foreground text-sm">
                          {item.category} · {formatDate(item.scheduledDate)}
                        </p>
                      </div>
                      <Badge variant="secondary">{formatDday(item.dday)}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <DashboardEmpty
                  icon={CalendarClock}
                  title="다가오는 일정이 없습니다."
                />
              )}
            </CardContent>
          </Card>

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle>다가오는 잔금</CardTitle>
              <CardDescription>
                남은 금액을 잔금 예정일 순으로 표시합니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {data.upcomingBalances.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {data.upcomingBalances.map((balance) => (
                    <div
                      key={balance.id}
                      className="bg-muted/40 flex items-start justify-between gap-3 rounded-md p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{balance.title}</p>
                        <p className="text-muted-foreground text-sm">
                          {balance.vendorName ?? balance.category} ·{' '}
                          {formatShortDate(balance.dueOn)}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatCurrency(balance.remainingAmount)}원
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <DashboardEmpty
                  icon={WalletCards}
                  title="지급 예정 내역이 없습니다."
                />
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card className="gap-2 py-4 shadow-none">
      <CardHeader className="px-4">
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent className="px-4 text-xl font-semibold tabular-nums">
        {value}
      </CardContent>
    </Card>
  );
}

function DashboardEmpty({
  icon: Icon,
  title,
}: {
  icon: React.ElementType;
  title: string;
}) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>
          Budget Ledger 또는 Plan에서 새 항목을 추가하세요.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

function SetupNotice({ message }: { message: string }) {
  return (
    <Alert variant="destructive">
      <CircleAlert aria-hidden="true" />
      <AlertTitle>Wedding 저장 파일을 확인해주세요.</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('ko-KR').format(value);
}

function formatDate(date: string | null) {
  return date ? formatShortDate(date) : '날짜 없음';
}

function formatDday(dday: number | null) {
  if (dday === null) return '-';
  if (dday === 0) return 'D-Day';
  return dday > 0 ? `D-${dday}` : `D+${Math.abs(dday)}`;
}
