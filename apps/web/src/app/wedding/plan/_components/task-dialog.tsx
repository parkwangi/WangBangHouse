'use client';

import type { ReactNode } from 'react';
import { useState, useTransition } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarPlus, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useForm } from 'react-hook-form';

import type {
  CreateWeddingScheduleItemFormInput,
  CreateWeddingScheduleItemInput,
  UpdateWeddingScheduleItemFormInput,
  UpdateWeddingScheduleItemInput,
} from '@repo/api/wedding/plan/schema';
import type { WeddingScheduleItem } from '@repo/api/wedding/plan/types';
import {
  createWeddingScheduleItemSchema,
  updateWeddingScheduleItemSchema,
} from '@repo/api/wedding/plan/schema';
import {
  formatDateKey,
  formatReadableDate,
} from '@repo/api/wedding/shared/date';
import { Button } from '@repo/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@repo/ui/components/dialog';
import { Input } from '@repo/ui/components/input';
import { Textarea } from '@repo/ui/components/textarea';

import { weddingPlanApi } from '@/api/client/plan';
import { getApiErrorMessage } from '@/api/error';

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: ReactNode;
  selectedDate: string;
  tasks: WeddingScheduleItem[];
  onTaskCreated: (task: WeddingScheduleItem) => void;
  onTaskUpdated: (task: WeddingScheduleItem) => void;
  onTaskDeleted: (taskId: string) => void;
}

export function TaskDialog({
  open,
  onOpenChange,
  trigger,
  selectedDate,
  tasks,
  onTaskCreated,
  onTaskUpdated,
  onTaskDeleted,
}: TaskDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[min(800px,calc(100vh-2rem))] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{formatReadableDate(selectedDate)}</DialogTitle>
          <DialogDescription>
            새 일정을 추가하거나 등록된 일정을 관리합니다.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-[320px_minmax(0,1fr)]">
          <section className="space-y-3 md:order-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">등록된 일정</h3>
              <span className="text-muted-foreground text-xs">
                {tasks.length}개
              </span>
            </div>
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onTaskUpdated={onTaskUpdated}
                  onTaskDeleted={onTaskDeleted}
                />
              ))
            ) : (
              <p className="text-muted-foreground rounded-md border border-dashed p-4 text-sm">
                선택한 날짜에 등록된 일정이 없습니다.
              </p>
            )}
          </section>

          <section className="md:border-border md:border-r md:pr-6">
            <CalendarEventForm
              key={selectedDate}
              selectedDate={selectedDate}
              onTaskCreated={onTaskCreated}
            />
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TaskItem({
  task,
  onTaskUpdated,
  onTaskDeleted,
}: {
  task: WeddingScheduleItem;
  onTaskUpdated: (task: WeddingScheduleItem) => void;
  onTaskDeleted: (taskId: string) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <EditCalendarEventForm
        task={task}
        onCancel={() => {
          setIsEditing(false);
        }}
        onTaskUpdated={(updatedTask) => {
          setIsEditing(false);
          onTaskUpdated(updatedTask);
        }}
      />
    );
  }

  function deleteTask() {
    if (!window.confirm('이 일정을 삭제할까요?')) {
      return;
    }

    setMessage(null);

    startTransition(async () => {
      const result = await weddingPlanApi
        .deleteScheduleItem(task.id)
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

      onTaskDeleted(task.id);
    });
  }

  return (
    <article className="bg-muted/30 space-y-3 rounded-md p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium">{task.title}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsEditing(true);
            }}
            disabled={isPending}
          >
            <Pencil className="size-4" aria-hidden="true" />
            <span className="sr-only">일정 수정</span>
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={deleteTask}
            disabled={isPending}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            <span className="sr-only">일정 삭제</span>
          </Button>
        </div>
      </div>
      {task.memo ? (
        <p className="text-muted-foreground text-sm whitespace-pre-wrap">
          {task.memo}
        </p>
      ) : null}
      {message ? <p className="text-destructive text-sm">{message}</p> : null}
    </article>
  );
}

function CalendarEventForm({
  selectedDate,
  onTaskCreated,
}: {
  selectedDate: string;
  onTaskCreated: (task: WeddingScheduleItem) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [formMessage, setFormMessage] = useState<string | null>(null);

  const form = useForm<
    CreateWeddingScheduleItemFormInput,
    unknown,
    CreateWeddingScheduleItemInput
  >({
    resolver: zodResolver(createWeddingScheduleItemSchema),
    defaultValues: {
      title: '',
      category: '일정',
      scheduledDate: selectedDate,
      memo: '',
    },
  });

  function onSubmit(input: CreateWeddingScheduleItemInput) {
    setFormMessage(null);

    startTransition(async () => {
      const result = await weddingPlanApi
        .createScheduleItem(input)
        .catch(async (error: unknown) => ({
          ok: false as const,
          message: await getApiErrorMessage(
            error,
            '일정을 추가하지 못했습니다.',
          ),
        }));

      if (!result.ok) {
        setFormMessage(result.message ?? '일정을 추가하지 못했습니다.');
        return;
      }

      if (!result.data) {
        setFormMessage('생성된 일정을 불러오지 못했습니다.');
        return;
      }

      form.reset({
        title: '',
        category: '일정',
        scheduledDate: selectedDate,
        memo: '',
      });
      setFormMessage(null);
      onTaskCreated(result.data);
    });
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="flex items-center gap-2">
        <CalendarPlus className="text-primary size-5" aria-hidden="true" />
        <div>
          <h3 className="font-semibold">새 일정 추가</h3>
          <p className="text-muted-foreground text-xs">
            <span className="text-destructive">*</span> 표시는 필수 항목입니다.
          </p>
        </div>
      </div>

      <input type="hidden" {...form.register('category')} />

      <div className="space-y-4">
        <Field
          label="일정명"
          required
          error={form.formState.errors.title?.message}
        >
          <Input
            {...form.register('title')}
            placeholder="예: 드레스 투어"
            disabled={isPending}
            aria-required="true"
            aria-invalid={Boolean(form.formState.errors.title)}
          />
        </Field>

        <Field
          label="날짜"
          required
          error={form.formState.errors.scheduledDate?.message}
        >
          <Input
            type="date"
            {...form.register('scheduledDate')}
            disabled={isPending}
            aria-required="true"
            aria-invalid={Boolean(form.formState.errors.scheduledDate)}
          />
        </Field>

        <Field
          label="메모"
          optional
          error={form.formState.errors.memo?.message}
        >
          <Textarea
            {...form.register('memo')}
            rows={4}
            placeholder="준비할 내용이나 참고사항"
            disabled={isPending}
            className="min-h-28 resize-none"
            aria-invalid={Boolean(form.formState.errors.memo)}
          />
        </Field>
      </div>

      {formMessage ? (
        <p
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm"
          role="alert"
        >
          {formMessage}
        </p>
      ) : null}

      <Button type="submit" className="w-full" size="lg" disabled={isPending}>
        <Plus className="size-4" aria-hidden="true" />
        {isPending ? '추가 중...' : '일정 추가'}
      </Button>
    </form>
  );
}

function EditCalendarEventForm({
  task,
  onCancel,
  onTaskUpdated,
}: {
  task: WeddingScheduleItem;
  onCancel: () => void;
  onTaskUpdated: (task: WeddingScheduleItem) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const form = useForm<
    UpdateWeddingScheduleItemFormInput,
    unknown,
    UpdateWeddingScheduleItemInput
  >({
    resolver: zodResolver(updateWeddingScheduleItemSchema),
    defaultValues: {
      scheduleItemId: task.id,
      title: task.title,
      category: task.category,
      scheduledDate: task.scheduledDate
        ? formatDateKey(task.scheduledDate)
        : '',
      memo: task.memo ?? '',
    },
  });

  function onSubmit(input: UpdateWeddingScheduleItemInput) {
    setFormMessage(null);
    startTransition(async () => {
      const result = await weddingPlanApi
        .updateScheduleItem(input)
        .catch(async (error: unknown) => ({
          ok: false as const,
          message: await getApiErrorMessage(
            error,
            '일정을 수정하지 못했습니다.',
          ),
        }));

      if (!result.ok) {
        setFormMessage(result.message ?? '일정을 수정하지 못했습니다.');
        return;
      }

      if (!result.data) {
        setFormMessage('수정된 일정을 불러오지 못했습니다.');
        return;
      }

      onTaskUpdated(result.data);
    });
  }

  return (
    <form
      className="border-border space-y-4 rounded-md border p-4"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">일정 수정</h3>
          <p className="text-muted-foreground text-xs">
            <span className="text-destructive">*</span> 표시는 필수 항목입니다.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onCancel}
          disabled={isPending}
        >
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">수정 취소</span>
        </Button>
      </div>
      <input type="hidden" {...form.register('scheduleItemId')} />
      <input type="hidden" {...form.register('category')} />
      <Field
        label="일정명"
        required
        error={form.formState.errors.title?.message}
      >
        <Input
          {...form.register('title')}
          disabled={isPending}
          aria-required="true"
          aria-invalid={Boolean(form.formState.errors.title)}
        />
      </Field>
      <Field
        label="날짜"
        required
        error={form.formState.errors.scheduledDate?.message}
      >
        <Input
          type="date"
          {...form.register('scheduledDate')}
          disabled={isPending}
          aria-required="true"
          aria-invalid={Boolean(form.formState.errors.scheduledDate)}
        />
      </Field>
      <Field label="메모" optional error={form.formState.errors.memo?.message}>
        <Textarea
          {...form.register('memo')}
          rows={4}
          placeholder="준비할 내용이나 참고사항"
          disabled={isPending}
          className="min-h-28 resize-none"
          aria-invalid={Boolean(form.formState.errors.memo)}
        />
      </Field>
      {formMessage ? (
        <p
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border px-3 py-2 text-sm"
          role="alert"
        >
          {formMessage}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={isPending}>
        <Save className="size-4" aria-hidden="true" />
        {isPending ? '저장 중...' : '변경사항 저장'}
      </Button>
    </form>
  );
}

function Field({
  label,
  required = false,
  optional = false,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="flex items-center gap-1 text-sm font-medium">
        {label}
        {required ? (
          <span className="text-destructive" aria-label="필수">
            *
          </span>
        ) : null}
        {optional ? (
          <span className="text-muted-foreground text-xs font-normal">
            선택
          </span>
        ) : null}
      </span>
      {children}
      {error ? (
        <span className="text-destructive block text-xs" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}
