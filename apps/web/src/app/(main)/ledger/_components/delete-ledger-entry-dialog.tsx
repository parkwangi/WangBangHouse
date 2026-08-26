'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';

import type { LedgerEntry } from '@repo/api/household/ledger/types';
import { Button } from '@repo/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@repo/ui/components/dialog';
import { FieldError } from '@repo/ui/components/field';

import { householdLedgerApi } from '~/api/client/ledger';
import { getApiErrorMessage } from '~/api/error';

export function DeleteLedgerEntryDialog({ entry }: { entry: LedgerEntry }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function changeOpen(nextOpen: boolean) {
    if (isPending) return;
    setOpen(nextOpen);
    setMessage(null);
  }

  function deleteEntry() {
    setMessage(null);

    startTransition(async () => {
      const result = await householdLedgerApi
        .deleteEntry(entry.id)
        .catch(async (error: unknown) => ({
          ok: false as const,
          message: await getApiErrorMessage(
            error,
            '가계부 내역을 삭제하지 못했습니다.',
          ),
        }));

      if (!result.ok) {
        setMessage(result.message ?? '가계부 내역을 삭제하지 못했습니다.');
        return;
      }

      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="ghost" size="icon">
          <Trash2 data-icon="inline-start" aria-hidden="true" />
          <span className="sr-only">가계부 내역 삭제</span>
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={!isPending}>
        <DialogHeader>
          <DialogTitle>가계부 내역을 삭제할까요?</DialogTitle>
          <DialogDescription>
            “{entry.title}” 내역이 로컬 저장 파일에서 삭제됩니다. 이 작업은
            되돌릴 수 없습니다.
          </DialogDescription>
        </DialogHeader>
        {message ? <FieldError>{message}</FieldError> : null}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              changeOpen(false);
            }}
            disabled={isPending}
          >
            취소
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={deleteEntry}
            disabled={isPending}
          >
            {isPending ? '삭제 중...' : '삭제'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
