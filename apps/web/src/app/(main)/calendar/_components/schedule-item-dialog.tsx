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
import { Textarea } from '@repo/ui/components/textarea';
import { createHouseholdScheduleItemSchema } from '@repo/validator/household/calendar';

import { householdCalendarApi } from '~/api/client/calendar';
import { getApiErrorMessage } from '~/api/error';
import { ownerOrder, scheduleOwners } from './schedule-owners';

type TextFieldName =
  | 'scheduledOn'
  | 'endsOn'
  | 'startTime'
  | 'endTime'
  | 'title';

interface ScheduleItemDialogProps {
  item?: HouseholdScheduleItem;
  defaultScheduledOn: string;
  disabled?: boolean;
}

export function ScheduleItemDialog({
  item,
  defaultScheduledOn,
  disabled = false,
}: ScheduleItemDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [allDay, setAllDay] = useState(false);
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
    if (nextOpen) {
      setAllDay(Boolean(item && !item.startTime && !item.endTime));
      form.reset(getDefaultValues(item, defaultScheduledOn));
    }
  }

  function onSubmit(input: CreateHouseholdScheduleItemInput) {
    setFormMessage(null);
    startTransition(async () => {
      const values = allDay
        ? { ...input, startTime: undefined, endTime: undefined }
        : input;
      const request = item
        ? householdCalendarApi.updateItem({ id: item.id, ...values })
        : householdCalendarApi.createItem(values);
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
            하루 일정은 시작일과 종료일을 같게 두세요.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form
            className="flex flex-col gap-6"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FieldGroup className="gap-5">
              <div className="grid grid-cols-2 gap-3 sm:gap-5">
                <ScheduleTextField
                  name="scheduledOn"
                  label="시작일"
                  type="date"
                  disabled={isPending}
                />
                <ScheduleTextField
                  name="endsOn"
                  label="종료일"
                  type="date"
                  disabled={isPending}
                />
              </div>
              <OwnerField disabled={isPending} />
              <ScheduleTextField
                name="title"
                label="일정 제목"
                placeholder="예: 은행 방문"
                disabled={isPending}
              />
              <label className="flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  className="accent-primary size-4"
                  checked={allDay}
                  disabled={isPending}
                  onChange={(event) => {
                    setAllDay(event.target.checked);
                  }}
                />
                하루 종일
              </label>
              {!allDay && (
                <div className="grid grid-cols-2 gap-3 sm:gap-5">
                  <ScheduleTextField
                    name="startTime"
                    label="시작 시간"
                    type="time"
                    required
                    disabled={isPending}
                  />
                  <ScheduleTextField
                    name="endTime"
                    label="종료 시간"
                    type="time"
                    disabled={isPending}
                  />
                </div>
              )}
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

function OwnerField({ disabled }: { disabled: boolean }) {
  const { register } = useFormContext<CreateHouseholdScheduleItemFormInput>();
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 text-sm font-medium">일정 구분</legend>
      <div className="grid grid-cols-3 gap-1">
        {ownerOrder.map((owner) => (
          <label key={owner} className="cursor-pointer">
            <input
              type="radio"
              className="peer sr-only"
              {...register('owner')}
              value={owner}
            />
            <span
              className={`flex h-9 items-center justify-center rounded-md text-sm font-medium peer-checked:ring-2 peer-checked:ring-inset peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${scheduleOwners[owner].style}`}
            >
              {scheduleOwners[owner].label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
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
  const { control, getValues, setValue } =
    useFormContext<CreateHouseholdScheduleItemFormInput>();
  const { field, fieldState } = useController({ control, name });
  const value = typeof field.value === 'string' ? field.value : '';
  return (
    <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
      <FieldLabel htmlFor={`schedule-${name}`}>{label}</FieldLabel>
      <Input
        id={`schedule-${name}`}
        {...field}
        {...inputProps}
        onChange={(event) => {
          const next = event.target.value;
          if (name === 'scheduledOn' && next) {
            const end = getValues('endsOn');
            if (!end || end === value || end < next) {
              setValue('endsOn', next, { shouldValidate: true });
            }
          }
          field.onChange(event);
        }}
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
    endsOn: item?.endsOn ?? item?.scheduledOn ?? defaultScheduledOn,
    startTime: item?.startTime ?? '',
    endTime: item?.endTime ?? '',
    owner: item?.owner ?? 'shared',
    title: item?.title ?? '',
    memo: item?.memo ?? '',
  };
}
