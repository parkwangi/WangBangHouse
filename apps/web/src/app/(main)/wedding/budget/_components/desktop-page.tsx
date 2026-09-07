import {
  CalendarClock,
  CircleAlert,
  FileText,
  ReceiptText,
  Wallet,
} from 'lucide-react';

import type { BudgetItem, BudgetSummary } from '@repo/api/wedding/budget/types';
import { formatShortDate } from '@repo/api/wedding/shared/date';
import { Alert, AlertDescription, AlertTitle } from '@repo/ui/components/alert';
import { Badge } from '@repo/ui/components/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table';

import { BudgetItemForm } from './budget-item-form';
import { BudgetItemActions } from './budget-item-actions';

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
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-semibold">결혼 비용</h1>
            <p className="text-muted-foreground text-sm">
              계약 금액과 지급한 금액, 남은 잔금을 함께 관리합니다.
            </p>
          </div>
          <BudgetItemForm disabled={Boolean(setupError)} />
        </div>

        {setupError ? <SetupNotice message={setupError} /> : null}
        <SummaryGrid summary={summary} />

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">비용 내역</h2>
              <p className="text-muted-foreground text-sm">
                총 {items.length}개 항목
              </p>
            </div>
            <p className="text-muted-foreground text-xs">금액 단위: 원</p>
          </div>

          <div className="grid gap-3 md:hidden">
            {items.length > 0 ? (
              items.map((item) => <BudgetItemCard key={item.id} item={item} />)
            ) : (
              <BudgetEmptyState />
            )}
          </div>

          <div className="border-border bg-background hidden rounded-md border md:block">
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
      label: '총 계약',
      value: summary.totalContractedAmount,
      icon: ReceiptText,
    },
    { label: '지급 완료', value: summary.totalPaidAmount, icon: Wallet },
    { label: '남은 금액', value: summary.remainingAmount, icon: CalendarClock },
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.label} className="min-w-0 gap-3 py-4 shadow-none">
          <CardHeader className="grid grid-cols-[1fr_auto] items-center px-4">
            <CardDescription>{card.label}</CardDescription>
            <card.icon className="text-muted-foreground" aria-hidden="true" />
          </CardHeader>
          <CardContent className="truncate px-4 text-lg font-semibold tabular-nums sm:text-xl">
            {formatCurrency(card.value)}원
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function BudgetTable({ items }: { items: BudgetItem[] }) {
  return (
    <Table className="min-w-245 table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className="w-[12%]">상태</TableHead>
          <TableHead className="w-[28%]">항목</TableHead>
          <TableHead className="w-[14%] text-right">계약</TableHead>
          <TableHead className="w-[14%] text-right">지급</TableHead>
          <TableHead className="w-[14%] text-right">남음</TableHead>
          <TableHead className="w-[12%]">잔금 예정</TableHead>
          <TableHead className="w-[8%]">관리</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.length > 0 ? (
          items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <StatusBadge item={item} />
                <p className="text-muted-foreground mt-1 text-xs">
                  {item.category}
                </p>
              </TableCell>
              <TableCell className="whitespace-normal">
                <p className="font-medium">{item.title}</p>
                {item.vendorName ? (
                  <p className="text-muted-foreground mt-1 text-xs">
                    {item.vendorName}
                  </p>
                ) : null}
                {item.memo ? (
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                    {item.memo}
                  </p>
                ) : null}
                <ContractLink item={item} />
              </TableCell>
              <AmountCell value={item.contractedAmount} />
              <AmountCell value={item.paidAmount} />
              <AmountCell value={item.remainingAmount} emphasized />
              <TableCell>
                {formatPaymentDate(item.remainingDueOn)}
              </TableCell>
              <TableCell>
                <BudgetItemActions item={item} />
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={7}>
              <BudgetEmptyState />
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

function BudgetItemCard({ item }: { item: BudgetItem }) {
  return (
    <Card className="gap-4 py-4 shadow-none">
      <CardHeader className="grid grid-cols-[1fr_auto] px-4">
        <div className="min-w-0">
          <CardDescription>{item.category}</CardDescription>
          <CardTitle className="truncate">{item.title}</CardTitle>
          {item.vendorName ? (
            <p className="text-muted-foreground truncate text-xs">
              {item.vendorName}
            </p>
          ) : null}
        </div>
        <StatusBadge item={item} />
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-4">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <MobileAmount label="계약" value={item.contractedAmount} />
          <MobileAmount label="지급" value={item.paidAmount} />
          <MobileAmount label="남음" value={item.remainingAmount} emphasized />
        </dl>
        <p className="text-muted-foreground text-xs">
          잔금 예정일 {formatPaymentDate(item.remainingDueOn)}
        </p>
        <ContractLink item={item} />
      </CardContent>
      <CardFooter className="justify-end px-4">
        <BudgetItemActions item={item} />
      </CardFooter>
    </Card>
  );
}

function ContractLink({ item }: { item: BudgetItem }) {
  if (!item.contractId) return null;

  return (
    <a
      href={`/api/wedding/budget/contracts/${item.contractId}`}
      className="text-primary mt-1 inline-flex max-w-full items-center gap-1 text-xs font-medium hover:underline"
    >
      <FileText className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.contractFileName ?? '계약서'}</span>
    </a>
  );
}

function StatusBadge({ item }: { item: BudgetItem }) {
  if (item.remainingAmount === 0 && item.paidAmount > 0) {
    return <Badge variant="positive">지급 완료</Badge>;
  }
  return <Badge variant="outline">계약</Badge>;
}

function AmountCell({
  value,
  emphasized = false,
}: {
  value: number;
  emphasized?: boolean;
}) {
  return (
    <TableCell
      className={
        emphasized
          ? 'text-right font-semibold tabular-nums'
          : 'text-right tabular-nums'
      }
    >
      {formatCurrency(value)}
    </TableCell>
  );
}

function MobileAmount({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: number;
  emphasized?: boolean;
}) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd
        className={emphasized ? 'font-semibold tabular-nums' : 'tabular-nums'}
      >
        {formatCurrency(value)}원
      </dd>
    </div>
  );
}

function BudgetEmptyState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ReceiptText aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>등록된 비용 항목이 없습니다.</EmptyTitle>
        <EmptyDescription>
          첫 계약을 추가하면 지급한 계약금과 남은 잔금을 확인할 수 있습니다.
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

function formatPaymentDate(date: string | null) {
  return date ? formatShortDate(date) : '-';
}
