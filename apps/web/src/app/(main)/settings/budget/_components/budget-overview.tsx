import type { Budget } from '@repo/api/household/budget';
import { Card } from '@repo/ui/components/card';

import { budgetTotals, forecast, won } from '~/lib/budget';

export function BudgetOverview({ budget }: { budget: Budget }) {
  const totals = budgetTotals(budget);
  const parts = [
    {
      label: '개인 생활비',
      amount: totals.personal,
      color: 'bg-budget-personal',
    },
    { label: '공동지출', amount: totals.shared, color: 'bg-budget-shared' },
    { label: '저축', amount: totals.savings, color: 'bg-budget-savings' },
    { label: '투자', amount: totals.investment, color: 'bg-budget-investment' },
  ];
  return (
    <Card className="gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-muted-foreground text-sm">월 실수령 합계</p>
          <p className="mt-1 text-3xl font-bold tracking-tight">
            {won(budget.income)}
          </p>
        </div>
        {totals.shortfall > 0 ? (
          <strong className="text-negative">
            예산 부족액 {won(totals.shortfall)}
          </strong>
        ) : (
          <p className="bg-muted rounded-full px-3 py-1 text-sm">
            저축 · 투자 {won(totals.available)}
          </p>
        )}
      </div>
      <div
        className="bg-muted flex h-3 gap-0.5 overflow-hidden rounded-full"
        aria-hidden="true"
      >
        {parts
          .filter((part) => part.amount > 0)
          .map((part) => (
            <span
              className={part.color}
              key={part.label}
              style={{ flexGrow: part.amount }}
            />
          ))}
      </div>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {parts.map((part) => (
          <div key={part.label}>
            <dt className="text-muted-foreground flex items-center gap-2 text-sm">
              <span className={`size-2.5 rounded-full ${part.color}`} />
              {part.label}
            </dt>
            <dd className="mt-1 flex flex-wrap items-baseline gap-x-2 font-semibold">
              {won(part.amount)}
              {budget.income > 0 && (
                <span className="text-muted-foreground text-xs font-normal">
                  {Math.round((part.amount / budget.income) * 1000) / 10}%
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function Forecast({
  savings,
  investment,
}: {
  savings: number;
  investment: number;
}) {
  return (
    <Card className="min-w-0 gap-4 p-5">
      <h2 className="font-semibold">예상 저축·투자 금액</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm whitespace-nowrap">
          <thead className="text-muted-foreground">
            <tr>
              {[
                '기간',
                '납입 원금',
                '저축 · 연 3%',
                '투자 · 연 5%',
                '예상 수익',
                '예상 합계',
              ].map((label) => (
                <th
                  key={label}
                  className="px-2 pb-3 font-medium first:text-left"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[6, 12, 36, 60, 120].map((months) => {
              const row = forecast(savings, investment, months);
              return (
                <tr className="border-t" key={months}>
                  <th className="p-2 text-left font-medium">
                    {months === 6 ? '6개월' : `${months / 12}년`} 후
                  </th>
                  <td className="p-2">{won(row.principal)}</td>
                  <td className="p-2">{won(row.saved)}</td>
                  <td className="p-2">{won(row.invested)}</td>
                  <td className="text-positive p-2">{won(row.gain)}</td>
                  <td className="p-2 font-semibold">{won(row.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-muted-foreground text-xs/5">
        잔액 0원에서 매월 말 같은 금액을 납입하는 월 복리 가정입니다. 세금과
        수수료를 제외한 추정치이며 실제 수익은 달라질 수 있어요.
      </p>
    </Card>
  );
}
