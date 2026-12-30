'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';

import type { HouseholdScheduleItem } from '@repo/api/household/calendar/types';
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

import { householdCalendarApi } from '~/api/client/calendar';
import { getApiErrorMessage } from '~/api/error';

export function DeleteScheduleItemDialog({
  item,
}: {
  item: HouseholdScheduleItem;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function changeOpen(nextOpen: boolean) {
    if (isPending) return;
    setOpen(nextOpen);
    setMessage(null);
  }

  function deleteItem() {
    setMessage(null);
    startTransition(async () => {
      const result = await householdCalendarApi
        .deleteItem(item.id)
        .catch(async (error: unknown) => ({
          ok: false as const,
          message: await getApiErrorMessage(
            error,
            '일정을 삭제하지 못했습니다.',
          ),
        }));
      if (!result.ok) {
        setMessage(result.message ?? '일정을 삭제하지 못했습니다.');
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
          <span className="sr-only">일정 삭제</span>
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={!isPending}>
        <DialogHeader>
          <DialogTitle>일정을 삭제할까요?</DialogTitle>
          <DialogDescription>
            “{item.title}”{' '}
            {item.endsOn && item.endsOn !== item.scheduledOn
              ? `일정 전체(${item.scheduledOn} ~ ${item.endsOn})가 삭제됩니다.`
              : '일정이 삭제됩니다.'}{' '}
            이 작업은 되돌릴 수 없습니다.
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
            onClick={deleteItem}
            disabled={isPending}
          >
            {isPending ? '삭제 중...' : '삭제'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
