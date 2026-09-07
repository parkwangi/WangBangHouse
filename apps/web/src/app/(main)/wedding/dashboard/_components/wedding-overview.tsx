import Link from 'next/link';

import type { WeddingDashboardData } from '@repo/api/wedding/dashboard/types';
import { formatReadableDate } from '@repo/api/wedding/shared/date';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card';
import { Progress } from '@repo/ui/components/progress';

export function WeddingOverview({ data }: { data: WeddingDashboardData }) {
  const {
    settings,
    weddingDday,
    budgetProgressPercent,
    budgetAvailableAmount,
  } = data;
  const progressLabel =
    budgetProgressPercent === null
      ? null
      : new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 }).format(
          budgetProgressPercent,
        );
  const overBudget =
    budgetAvailableAmount !== null && budgetAvailableAmount < 0;

  return (
    <Card data-slot="wedding-overview">
      <CardHeader>
        <CardTitle>우리의 결혼식</CardTitle>
        <CardDescription>
          {settings.weddingDate
            ? formatReadableDate(settings.weddingDate)
            : '결혼일을 설정하면 D-day를 확인할 수 있습니다.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-3">
          {weddingDday !== null ? (
            <Badge variant="secondary">
              {weddingDday === 0
                ? 'D-Day'
                : weddingDday > 0
                  ? `D-${weddingDday}`
                  : `D+${Math.abs(weddingDday)}`}
            </Badge>
          ) : null}
          <p className="text-muted-foreground text-sm">
            {settings.venue ?? '예식장 미정'}
          </p>
        </div>
        {settings.targetBudget !== null &&
        budgetProgressPercent !== null &&
        budgetAvailableAmount !== null ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <p>
                목표 예산{' '}
                <strong className="tabular-nums">
                  {formatCurrency(settings.targetBudget)}원
                </strong>
              </p>
              <Badge variant={overBudget ? 'destructive' : 'secondary'}>
                목표 대비 계약 {progressLabel}%
              </Badge>
            </div>
            <Progress
              value={Math.min(budgetProgressPercent, 100)}
              aria-label="목표 예산 대비 계약 금액"
              aria-valuetext={`${progressLabel}%${overBudget ? ', 목표 예산 초과' : ''}`}
            />
            <p className="text-muted-foreground text-sm">
              {overBudget
                ? `목표 예산보다 ${formatCurrency(Math.abs(budgetAvailableAmount))}원 초과했습니다.`
                : `목표 예산까지 ${formatCurrency(budgetAvailableAmount)}원 여유가 있습니다.`}
            </p>
            <p className="text-muted-foreground text-xs">
              계약 금액을 기준으로 비교합니다. 실제 지급한 금액과 남은 잔금은
              아래에서 확인하세요.
            </p>
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">
            목표 예산을 설정하면 계약 금액과 비교할 수 있습니다.
          </p>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline" size="sm">
          <Link href="/settings">Wedding 설정</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('ko-KR').format(value);
}
