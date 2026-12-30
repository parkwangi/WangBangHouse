'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';
import {
  sortFn_alphanumeric as alphanumeric,
  sortFn_basic as basic,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  sortFn_text as text,
  useTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

import type {
  LedgerCategoryOptions,
  LedgerEntry,
} from '@repo/api/household/ledger/types';
import { Badge } from '@repo/ui/components/badge';
import { Button } from '@repo/ui/components/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@repo/ui/components/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components/table';
import { cn } from '@repo/ui/lib/utils';

import { DeleteLedgerEntryDialog } from './delete-ledger-entry-dialog';
import { LedgerEntryDialog } from './ledger-entry-dialog';

const ledgerTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric,
    basic,
    text,
  },
});

type LedgerColumnDef = ColumnDef<typeof ledgerTableFeatures, LedgerEntry>;

interface LedgerEntryTableProps {
  entries: LedgerEntry[];
  defaultOccurredOn: string;
  categoryOptions: LedgerCategoryOptions;
  showDate?: boolean;
}

export function LedgerEntryTable({
  entries,
  defaultOccurredOn,
  categoryOptions,
  showDate = true,
}: LedgerEntryTableProps) {
  const columns = useMemo(
    () =>
      createLedgerColumns({
        defaultOccurredOn,
        categoryOptions,
        showDate,
      }),
    [categoryOptions, defaultOccurredOn, showDate],
  );
  const table = useTable({
    features: ledgerTableFeatures,
    columns,
    data: entries,
  });

  return (
    <div data-slot="ledger-entry-table">
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(
                      header.column.id === 'incomeAmount' ||
                        header.column.id === 'expenseAmount' ||
                        header.column.id === 'actions'
                        ? 'text-right'
                        : undefined,
                      header.column.id === 'actions' ? 'w-24' : undefined,
                    )}
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div
        data-slot="ledger-entry-mobile-list"
        className="flex flex-col gap-3 md:hidden"
      >
        {entries.map((entry) => (
          <Card key={entry.id} className="gap-4 py-4 shadow-none">
            <CardHeader className="px-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <EntryTypeBadge type={entry.type} />
                    <span className="text-muted-foreground text-xs">
                      {showDate ? `${formatDate(entry.occurredOn)} · ` : ''}
                      {entry.category}
                      {entry.paymentMethod && ` · ${entry.paymentMethod}`}
                    </span>
                  </div>
                  <CardTitle className="truncate">{entry.title}</CardTitle>
                </div>
                <span
                  className={cn(
                    'shrink-0 font-semibold tabular-nums',
                    getEntryAmountClass(entry.type),
                  )}
                >
                  {formatSignedCurrency(entry)}
                </span>
              </div>
              {entry.memo ? (
                <CardDescription>{entry.memo}</CardDescription>
              ) : null}
            </CardHeader>
            <CardContent className="flex justify-end px-4">
              <LedgerEntryDialog
                entry={entry}
                defaultOccurredOn={defaultOccurredOn}
                categoryOptions={categoryOptions}
              />
              <DeleteLedgerEntryDialog entry={entry} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function createLedgerColumns({
  defaultOccurredOn,
  categoryOptions,
  showDate,
}: Omit<LedgerEntryTableProps, 'entries'>): LedgerColumnDef[] {
  const columns: LedgerColumnDef[] = [];

  if (showDate) {
    columns.push({
      accessorKey: 'occurredOn',
      header: ({ column }) => (
        <SortableHeader
          label="날짜"
          direction={column.getIsSorted()}
          onToggle={column.getToggleSortingHandler()}
        />
      ),
      cell: ({ row }) => formatDate(row.original.occurredOn),
    });
  }

  columns.push(
    {
      accessorKey: 'type',
      header: ({ column }) => (
        <SortableHeader
          label="구분"
          direction={column.getIsSorted()}
          onToggle={column.getToggleSortingHandler()}
        />
      ),
      cell: ({ row }) => <EntryTypeBadge type={row.original.type} />,
    },
    {
      accessorKey: 'category',
      header: ({ column }) => (
        <SortableHeader
          label="카테고리"
          direction={column.getIsSorted()}
          onToggle={column.getToggleSortingHandler()}
        />
      ),
    },
    {
      accessorKey: 'paymentMethod',
      header: '결제수단',
      cell: ({ row }) => (
        <span
          className="block max-w-32 truncate"
          title={row.original.paymentMethod}
        >
          {row.original.paymentMethod ?? '—'}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: ({ column }) => (
        <SortableHeader
          label="내용"
          direction={column.getIsSorted()}
          onToggle={column.getToggleSortingHandler()}
        />
      ),
      cell: ({ row }) => (
        <div className="flex max-w-xl flex-col gap-1 whitespace-normal">
          <span className="font-medium">{row.original.title}</span>
          {row.original.memo ? (
            <span className="text-muted-foreground text-xs">
              {row.original.memo}
            </span>
          ) : null}
        </div>
      ),
    },
    {
      id: 'incomeAmount',
      accessorFn: (entry) =>
        entry.type === 'income' ? entry.amount : undefined,
      header: ({ column }) => (
        <SortableHeader
          label="수입"
          direction={column.getIsSorted()}
          onToggle={column.getToggleSortingHandler()}
          align="right"
        />
      ),
      cell: ({ row }) =>
        row.original.type === 'income' ? (
          <p className="text-positive text-right font-semibold tabular-nums">
            +{formatCurrency(row.original.amount)}
          </p>
        ) : null,
    },
    {
      id: 'expenseAmount',
      accessorFn: (entry) =>
        entry.type === 'expense' ? entry.amount : undefined,
      header: ({ column }) => (
        <SortableHeader
          label="지출"
          direction={column.getIsSorted()}
          onToggle={column.getToggleSortingHandler()}
          align="right"
        />
      ),
      cell: ({ row }) =>
        row.original.type === 'expense' ? (
          <p className="text-negative text-right font-semibold tabular-nums">
            -{formatCurrency(row.original.amount)}
          </p>
        ) : null,
    },
    {
      id: 'actions',
      header: '관리',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <LedgerEntryDialog
            entry={row.original}
            defaultOccurredOn={defaultOccurredOn}
            categoryOptions={categoryOptions}
          />
          <DeleteLedgerEntryDialog entry={row.original} />
        </div>
      ),
    },
  );

  return columns;
}

function SortableHeader({
  label,
  direction,
  onToggle,
  align = 'left',
}: {
  label: string;
  direction: false | 'asc' | 'desc';
  onToggle: undefined | ((event: unknown) => void);
  align?: 'left' | 'right';
}) {
  const SortIcon =
    direction === 'asc'
      ? ArrowUp
      : direction === 'desc'
        ? ArrowDown
        : ArrowUpDown;

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={cn('-mx-3', align === 'right' ? 'ml-auto' : undefined)}
      onClick={onToggle}
    >
      {label}
      <SortIcon data-icon="inline-end" aria-hidden="true" />
    </Button>
  );
}

function EntryTypeBadge({ type }: { type: LedgerEntry['type'] }) {
  return (
    <Badge variant={type === 'income' ? 'positive' : 'negative'}>
      {type === 'income' ? '수입' : '지출'}
    </Badge>
  );
}

function getEntryAmountClass(type: LedgerEntry['type']) {
  return type === 'income' ? 'text-positive' : 'text-negative';
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
    timeZone: 'Asia/Seoul',
  }).format(new Date(`${date}T00:00:00+09:00`));
}

function formatCurrency(amount: number) {
  return `${amount.toLocaleString('ko-KR')}원`;
}

function formatSignedCurrency(entry: LedgerEntry) {
  return `${entry.type === 'income' ? '+' : '-'}${formatCurrency(entry.amount)}`;
}
