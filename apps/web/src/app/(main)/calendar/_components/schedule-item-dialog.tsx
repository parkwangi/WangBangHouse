'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus } from 'lucide-react';
import {
  FormProvider,
  useController,
  useForm,
  useFormContext,
} from 'react-hook-form';

import type { HouseholdScheduleItem } from '@repo/api/household/calendar/types';
import type {
  CreateHouseholdScheduleItemFormInput,
  CreateHouseholdScheduleItemInput,
} from '@repo/validator/household/calendar';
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@repo/ui/components/field';
import { Input } from '@repo/ui/components/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select';
import { Textarea } from '@repo/ui/components/textarea';
import { createHouseholdScheduleItemSchema } from '@repo/validator/household/calendar';

import { householdCalendarApi } from '~/api/client/calendar';
import { getApiErrorMessage } from '~/api/error';

const customCategoryValue = '__custom_category__';
type TextFieldName = 'scheduledOn' | 'startTime' | 'endTime' | 'title';

interface ScheduleItemDialogProps {
  item?: HouseholdScheduleItem;
  defaultScheduledOn: string;
  categoryOptions: string[];
  disabled?: boolean;
}

export function ScheduleItemDialog({
  item,
  defaultScheduledOn,
  categoryOptions,
  disabled = false,
}: ScheduleItemDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const form = useForm<
    CreateHouseholdScheduleItemFormInput,
    unknown,
    CreateHouseholdScheduleItemInput
  >({
    resolver: zodResolver(createHouseholdScheduleItemSchema),
    defaultValues: getDefaultValues(item, defaultScheduledOn),
  });
  const editing = Boolean(item);

  function changeOpen(nextOpen: boolean) {
    if (isPending) return;
    setOpen(nextOpen);
    setFormMessage(null);
    if (!nextOpen) form.reset(getDefaultValues(item, defaultScheduledOn));
  }

  function onSubmit(input: CreateHouseholdScheduleItemInput) {
    setFormMessage(null);
    startTransition(async () => {
      const request = item
        ? householdCalendarApi.updateItem({ id: item.id, ...input })
        : householdCalendarApi.createItem(input);
      const result = await request.catch(async (error: unknown) => ({
        ok: false as const,
        message: await getApiErrorMessage(
          error,
          editing
            ? '일정을 수정하지 못했습니다.'
            : '일정을 추가하지 못했습니다.',
        ),
      }));
      if (!result.ok) {
        setFormMessage(
          result.message ??
            (editing
              ? '일정을 수정하지 못했습니다.'
              : '일정을 추가하지 못했습니다.'),
        );
        return;
      }
      form.reset(getDefaultValues(undefined, defaultScheduledOn));
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        {editing ? (
          <Button type="button" variant="ghost" size="icon">
            <Pencil data-icon="inline-start" aria-hidden="true" />
            <span className="sr-only">일정 수정</span>
          </Button>
        ) : (
          <Button type="button" disabled={disabled}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            일정 추가
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{editing ? '일정 수정' : '일정 추가'}</DialogTitle>
          <DialogDescription>
            한 날짜의 생활 일정을 기록합니다.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form
            className="flex flex-col gap-6"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FieldGroup className="gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <ScheduleTextField
                  name="scheduledOn"
                  label="날짜"
                  type="date"
                  disabled={isPending}
                />
                <CategoryField options={categoryOptions} disabled={isPending} />
              </div>
              <ScheduleTextField
                name="title"
                label="일정 제목"
                placeholder="예: 은행 방문"
                disabled={isPending}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <ScheduleTextField
                  name="startTime"
                  label="시작 시간"
                  type="time"
                  disabled={isPending}
                />
                <ScheduleTextField
                  name="endTime"
                  label="종료 시간"
                  type="time"
                  disabled={isPending}
                />
              </div>
              <MemoField disabled={isPending} />
            </FieldGroup>
            {formMessage ? <FieldError>{formMessage}</FieldError> : null}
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
              <Button type="submit" disabled={isPending}>
                {isPending ? '저장 중...' : editing ? '수정 저장' : '일정 추가'}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

function CategoryField({
  options,
  disabled,
}: {
  options: string[];
  disabled: boolean;
}) {
  const { control } = useFormContext<CreateHouseholdScheduleItemFormInput>();
  const { field, fieldState } = useController({ control, name: 'category' });
  const value = typeof field.value === 'string' ? field.value : '';
  const [customMode, setCustomMode] = useState(
    () => value.length > 0 && !options.includes(value),
  );
  const showCustomInput =
    customMode || (value.length > 0 && !options.includes(value));
  function selectCategory(nextValue: string) {
    if (nextValue === customCategoryValue) {
      setCustomMode(true);
      field.onChange('');
      return;
    }
    setCustomMode(false);
    field.onChange(nextValue);
  }
  return (
    <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
      <FieldLabel htmlFor="schedule-category">카테고리</FieldLabel>
      <Select
        value={showCustomInput ? customCategoryValue : value}
        onValueChange={selectCategory}
        disabled={disabled}
      >
        <SelectTrigger
          id="schedule-category"
          className="w-full"
          aria-invalid={fieldState.invalid}
        >
          <SelectValue placeholder="카테고리 선택" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
            <SelectItem value={customCategoryValue}>
              새 카테고리 입력…
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      {showCustomInput ? (
        <Input
          {...field}
          value={value}
          placeholder="새 카테고리 이름"
          disabled={disabled}
          aria-invalid={fieldState.invalid}
        />
      ) : null}
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}

function ScheduleTextField({
  name,
  label,
  disabled,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, 'name'> & {
  name: TextFieldName;
  label: string;
  disabled: boolean;
}) {
  const { control } = useFormContext<CreateHouseholdScheduleItemFormInput>();
  const { field, fieldState } = useController({ control, name });
  const value = typeof field.value === 'string' ? field.value : '';
  return (
    <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
      <FieldLabel htmlFor={`schedule-${name}`}>{label}</FieldLabel>
      <Input
        id={`schedule-${name}`}
        {...field}
        {...inputProps}
        value={value}
        disabled={disabled}
        aria-invalid={fieldState.invalid}
      />
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}

function MemoField({ disabled }: { disabled: boolean }) {
  const { control } = useFormContext<CreateHouseholdScheduleItemFormInput>();
  const { field, fieldState } = useController({ control, name: 'memo' });
  const value = typeof field.value === 'string' ? field.value : '';
  return (
    <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
      <FieldLabel htmlFor="schedule-memo">메모</FieldLabel>
      <Textarea
        id="schedule-memo"
        {...field}
        value={value}
        rows={3}
        placeholder="선택 사항"
        disabled={disabled}
        aria-invalid={fieldState.invalid}
      />
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}

function getDefaultValues(
  item: HouseholdScheduleItem | undefined,
  defaultScheduledOn: string,
): CreateHouseholdScheduleItemFormInput {
  return {
    scheduledOn: item?.scheduledOn ?? defaultScheduledOn,
    startTime: item?.startTime ?? '',
    endTime: item?.endTime ?? '',
    category: item?.category ?? '',
    title: item?.title ?? '',
    memo: item?.memo ?? '',
  };
}
