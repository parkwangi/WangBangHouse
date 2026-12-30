import Link from 'next/link';

import { Card } from '@repo/ui/components/card';

import { budgetUsage, won } from '~/lib/budget';

export function BudgetUsage({
  personal = false,
  limit,
  spent,
}: {
  personal?: boolean;
  limit: number | null | undefined;
  spent: number;
}) {
  const link = (
    <Link
      className="text-sm font-medium underline underline-offset-4"
      href="/settings/budget"
    >
      월예산 설정
    </Link>
  );
  if (limit === null || limit === undefined)
    return (
      <Card className="flex-row flex-wrap items-center justify-between gap-2 p-4 text-sm">
        {limit === null
          ? '월예산을 설정하면 생활비가 얼마나 남았는지 볼 수 있어요.'
          : '월예산을 불러오지 못했습니다.'}
        {link}
      </Card>
    );
  const { remaining, percent } = budgetUsage(limit, spent);
  return (
    <Card className="gap-3 p-5 tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">
          {personal ? '개인 생활비' : '공동생활비'}
        </h3>
        {link}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>
          사용 {won(spent)}{' '}
          <span className="text-muted-foreground">/ 예산 {won(limit)}</span>
        </span>
        <strong className={remaining < 0 ? 'text-negative' : 'text-positive'}>
          {remaining < 0 ? '초과' : '남은 예산'} {won(Math.abs(remaining))}
        </strong>
      </div>
      <div className="flex items-center gap-3">
        <div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
          <div
            className={
              remaining < 0 ? 'bg-negative h-full' : 'bg-budget-shared h-full'
            }
            style={{ width: `${Math.min(100, percent ?? (spent ? 100 : 0))}%` }}
          />
        </div>
        <span className="text-xs font-medium">
          {percent === null ? '예산 0원' : `소진율 ${percent}%`}
        </span>
      </div>
      <p className="text-muted-foreground text-xs">
        선택한 달의 전체 지출을 현재 월예산과 비교합니다.
      </p>
    </Card>
  );
}
