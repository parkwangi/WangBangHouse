'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Trash2 } from 'lucide-react';

import type { BudgetItem } from '@repo/api/wedding/budget/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@repo/ui/components/alert-dialog';
import { Button } from '@repo/ui/components/button';

import { weddingBudgetApi } from '~/api/client/budget';
import { getApiErrorMessage } from '~/api/error';
import { BudgetItemForm } from './budget-item-form';

export function BudgetItemActions({ item }: { item: BudgetItem }) {
  return (
    <div data-slot="budget-item-actions" className="flex flex-wrap gap-2">
      {item.remainingAmount > 0 ? <CompletePaymentButton item={item} /> : null}
      <BudgetItemForm item={item} />
      <DeleteBudgetItemButton item={item} />
    </div>
  );
}

function CompletePaymentButton({ item }: { item: BudgetItem }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function completePayment() {
    setMessage(null);
    startTransition(async () => {
      const result = await weddingBudgetApi
        .completePayment(item.id)
        .catch(async (error: unknown) => ({
          ok: false as const,
          message: await getApiErrorMessage(
            error,
            '지급 완료로 변경하지 못했습니다.',
          ),
        }));
      if (!result.ok) {
        setMessage(result.message ?? '지급 완료로 변경하지 못했습니다.');
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="sm">
          <Check data-icon="inline-start" aria-hidden="true" />
          지급 완료
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>잔금을 모두 지급했나요?</AlertDialogTitle>
          <AlertDialogDescription>
            {formatCurrency(item.remainingAmount)}원을 지급 완료 처리하고 남은
            금액을 0원으로 변경합니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {message ? <p className="text-destructive text-sm">{message}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              completePayment();
            }}
          >
            {isPending ? '처리 중...' : '지급 완료'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DeleteBudgetItemButton({ item }: { item: BudgetItem }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function deleteItem() {
    setMessage(null);
    startTransition(async () => {
      const result = await weddingBudgetApi
        .deleteBudgetItem(item.id)
        .catch(async (error: unknown) => ({
          ok: false as const,
          message: await getApiErrorMessage(
            error,
            '비용 항목을 삭제하지 못했습니다.',
          ),
        }));
      if (!result.ok) {
        setMessage(result.message ?? '비용 항목을 삭제하지 못했습니다.');
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label="비용 항목 삭제">
          <Trash2 aria-hidden="true" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>비용 항목을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>
            {item.title}과 연결된 계약서 정보가 함께 삭제됩니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {message ? <p className="text-destructive text-sm">{message}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={(event) => {
              event.preventDefault();
              deleteItem();
            }}
          >
            {isPending ? '삭제 중...' : '삭제'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('ko-KR').format(value);
}
