import {
  CalendarClock,
  CircleDollarSign,
  FileText,
  ReceiptText,
  Wallet,
} from 'lucide-react';

import type { BudgetItem, BudgetSummary } from '@repo/api/wedding/budget/types';
import { formatShortDate } from '@repo/api/wedding/shared/date';
import { cn } from '@repo/ui/lib/utils';

import { BudgetItemForm } from '~/app/(main)/wedding/budget/_components/budget-item-form';

interface WeddingBudgetDesktopPageProps {
  items: BudgetItem[];
  summary: BudgetSummary;
  setupError: string | null;
}

export function WeddingBudgetDesktopPage({
  items,
  summary,
  setupError,
}: WeddingBudgetDesktopPageProps) {
  return (
    <main className="p-4 md:p-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold">예산 현황</h2>
            <p className="text-muted-foreground text-sm">
              총 {items.length}개 항목
            </p>
          </div>
          <BudgetItemForm disabled={Boolean(setupError)} />
        </div>

        {setupError ? <SetupNotice message={setupError} /> : null}

        <SummaryGrid summary={summary} />

        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">예산 내역</h2>
            <p className="text-muted-foreground text-xs">금액 단위: 원</p>
          </div>

          <div className="grid gap-3 md:hidden">
            {items.length > 0 ? (
              items.map((item) => <BudgetItemCard key={item.id} item={item} />)
            ) : (
              <EmptyState />
            )}
          </div>

          <div className="border-border bg-background hidden overflow-x-auto rounded-md border md:block">
            <BudgetTable items={items} />
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryGrid({ summary }: { summary: BudgetSummary }) {
  const cards = [
    {
      label: '총 예상',
      value: summary.totalEstimatedAmount,
      icon: CircleDollarSign,
    },
    {
      label: '총 계약',
      value: summary.totalContractedAmount,
      icon: ReceiptText,
    },
    { label: '결제 완료', value: summary.totalPaidAmount, icon: Wallet },
    { label: '남은 결제', value: summary.remainingAmount, icon: CalendarClock },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="border-border bg-background min-w-0 rounded-md border p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-muted-foreground text-sm">{card.label}</p>
            <card.icon
              className="text-muted-foreground size-4 shrink-0"
              aria-hidden="true"
            />
          </div>
          <p className="mt-3 truncate text-lg font-semibold sm:text-xl">
            {formatCurrency(card.value)}
          </p>
        </div>
      ))}
    </section>
  );
}

function BudgetTable({ items }: { items: BudgetItem[] }) {
  return (
    <table className="w-full min-w-275 table-fixed text-sm">
      <thead className="bg-muted/50 text-muted-foreground">
        <tr className="border-border border-b text-left">
          <th className="w-[11%] px-4 py-3 font-medium">카테고리</th>
          <th className="w-[20%] px-4 py-3 font-medium">항목</th>
          <th className="w-[11%] px-4 py-3 text-right font-medium">예상</th>
          <th className="w-[11%] px-4 py-3 text-right font-medium">계약</th>
          <th className="w-[11%] px-4 py-3 text-right font-medium">결제</th>
          <th className="w-[11%] px-4 py-3 text-right font-medium">잔액</th>
          <th className="w-[9%] px-4 py-3 font-medium">다음 결제</th>
          <th className="w-[9%] px-4 py-3 font-medium">잔금 결제</th>
          <th className="w-[7%] px-4 py-3 font-medium">계약서</th>
        </tr>
      </thead>
      <tbody>
        {items.length > 0 ? (
          items.map((item) => (
            <tr
              key={item.id}
              className="border-border hover:bg-muted/30 border-b last:border-b-0"
            >
              <td className="px-4 py-3 align-top">
                <StatusLabel item={item} />
                <p className="mt-1">{item.category}</p>
              </td>
              <td className="px-4 py-3 align-top">
                <p className="truncate font-medium">{item.title}</p>
                {item.memo ? (
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                    {item.memo}
                  </p>
                ) : null}
              </td>
              <AmountCell value={item.estimatedAmount} />
              <AmountCell value={item.contractedAmount} />
              <AmountCell value={item.paidAmount} />
              <AmountCell value={getRemainingAmount(item)} emphasized />
              <td className="px-4 py-3 align-top">
                {formatPaymentDate(item.paymentDueDate)}
              </td>
              <td className="px-4 py-3 align-top">
                {formatPaymentDate(item.balanceDueDate)}
              </td>
              <td className="px-4 py-3 align-top">
                <ContractLink item={item} />
              </td>
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={9}>
              <EmptyState />
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

function BudgetItemCard({ item }: { item: BudgetItem }) {
  return (
    <article className="border-border bg-background space-y-4 rounded-md border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">{item.category}</p>
          <h3 className="truncate font-semibold">{item.title}</h3>
        </div>
        <StatusLabel item={item} />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <MobileAmount label="예상" value={item.estimatedAmount} />
        <MobileAmount label="계약" value={item.contractedAmount} />
        <MobileAmount label="결제" value={item.paidAmount} />
        <MobileAmount
          label="잔액"
          value={getRemainingAmount(item)}
          emphasized
        />
      </dl>
      {item.paymentDueDate ||
      item.balanceDueDate ||
      item.memo ||
      item.contractDocumentId ? (
        <div className="border-border space-y-1 border-t pt-3">
          {item.paymentDueDate ? (
            <p className="text-muted-foreground text-xs">
              다음 결제 {formatPaymentDate(item.paymentDueDate)}
            </p>
          ) : null}
          {item.balanceDueDate ? (
            <p className="text-muted-foreground text-xs">
              잔금 결제 {formatPaymentDate(item.balanceDueDate)}
            </p>
          ) : null}
          {item.memo ? <p className="text-sm">비고: {item.memo}</p> : null}
          <ContractLink item={item} />
        </div>
      ) : null}
    </article>
  );
}

function ContractLink({ item }: { item: BudgetItem }) {
  if (!item.contractDocumentId)
    return <span className="text-muted-foreground">-</span>;

  return (
    <a
      href={`/api/wedding/budget/contracts/${item.contractDocumentId}`}
      className="text-primary inline-flex max-w-full items-center gap-1 text-xs font-medium hover:underline"
    >
      <FileText className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.contractFileName ?? '계약서'}</span>
    </a>
  );
}

function StatusLabel({ item }: { item: BudgetItem }) {
  const remaining = getRemainingAmount(item);
  const hasContract = item.contractedAmount !== null;
  const label =
    remaining === 0 && item.paidAmount > 0
      ? '결제 완료'
      : hasContract
        ? '계약'
        : '예상';

  return (
    <span
      className={cn(
        'inline-flex h-6 shrink-0 items-center rounded-sm px-2 text-xs font-medium',
        label === '결제 완료'
          ? 'bg-primary/10 text-primary'
          : 'bg-muted text-muted-foreground',
      )}
    >
      {label}
    </span>
  );
}

function AmountCell({
  value,
  emphasized = false,
}: {
  value: number | null;
  emphasized?: boolean;
}) {
  return (
    <td
      className={cn(
        'px-4 py-3 text-right align-top tabular-nums',
        emphasized && 'font-semibold',
      )}
    >
      {formatCurrency(value)}
    </td>
  );
}

function MobileAmount({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: number | null;
  emphasized?: boolean;
}) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className={cn('mt-1 tabular-nums', emphasized && 'font-semibold')}>
        {formatCurrency(value)}
      </dd>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-muted-foreground px-4 py-12 text-center text-sm">
      등록된 예산 항목이 없습니다.
    </div>
  );
}

function SetupNotice({ message }: { message: string }) {
  return (
    <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
      {message}
    </div>
  );
}

function getRemainingAmount(item: BudgetItem) {
  const baseAmount = item.contractedAmount ?? item.estimatedAmount;
  return Math.max(baseAmount - item.paidAmount, 0);
}

function formatCurrency(value: number | null) {
  if (value === null) return '-';
  return `${new Intl.NumberFormat('ko-KR').format(value)}원`;
}

function formatPaymentDate(date: string | null) {
  if (!date) return '-';
  return formatShortDate(date);
}
