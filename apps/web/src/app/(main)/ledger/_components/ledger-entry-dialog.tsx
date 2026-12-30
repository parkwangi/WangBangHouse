'use client';

import { useState, useTransition } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus } from 'lucide-react';
import {
  FormProvider,
  useController,
  useForm,
  useFormContext,
  useWatch,
} from 'react-hook-form';

import type {
  LedgerCategoryOptions,
  LedgerEntry,
} from '@repo/api/household/ledger/types';
import type {
  CreateLedgerEntryFormInput,
  CreateLedgerEntryInput,
} from '@repo/validator/household/ledger';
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
import { createLedgerEntrySchema } from '@repo/validator/household/ledger';

import { getApiErrorMessage } from '~/api/error';
import { useLedgerActions } from './ledger-actions';

interface LedgerEntryDialogProps {
  entry?: LedgerEntry;
  defaultOccurredOn: string;
  categoryOptions: LedgerCategoryOptions;
  disabled?: boolean;
}

type TextFieldName = 'occurredOn' | 'title' | 'amount';

export function LedgerEntryDialog({
  entry,
  defaultOccurredOn,
  categoryOptions,
  disabled = false,
}: LedgerEntryDialogProps) {
  const { api: householdLedgerApi, refresh } = useLedgerActions();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const form = useForm<
    CreateLedgerEntryFormInput,
    unknown,
    CreateLedgerEntryInput
  >({
    resolver: zodResolver(createLedgerEntrySchema),
    defaultValues: getDefaultValues(entry, defaultOccurredOn),
  });
  const editing = Boolean(entry);

  function changeOpen(nextOpen: boolean) {
    if (isPending) return;
    setOpen(nextOpen);
    setFormMessage(null);

    if (nextOpen) {
      form.reset(getDefaultValues(entry, defaultOccurredOn));
    }
  }

  function onSubmit(input: CreateLedgerEntryInput) {
    setFormMessage(null);

    startTransition(async () => {
      const request = entry
        ? householdLedgerApi.updateEntry({ id: entry.id, ...input })
        : householdLedgerApi.createEntry(input);
      const result = await request.catch(async (error: unknown) => ({
        ok: false as const,
        message: await getApiErrorMessage(
          error,
          editing
            ? '가계부 내역을 수정하지 못했습니다.'
            : '가계부 내역을 추가하지 못했습니다.',
        ),
      }));

      if (!result.ok) {
        setFormMessage(
          result.message ??
            (editing
              ? '가계부 내역을 수정하지 못했습니다.'
              : '가계부 내역을 추가하지 못했습니다.'),
        );
        return;
      }

      setOpen(false);
      refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        {editing ? (
          <Button type="button" variant="ghost" size="icon">
            <Pencil data-icon="inline-start" aria-hidden="true" />
            <span className="sr-only">가계부 내역 수정</span>
          </Button>
        ) : (
          <Button type="button" disabled={disabled}>
            <Plus data-icon="inline-start" aria-hidden="true" />
            내역 추가
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {editing ? '가계부 내역 수정' : '가계부 내역 추가'}
          </DialogTitle>
          <DialogDescription>
            수입과 지출은 실제로 발생한 날짜를 기준으로 기록합니다.
          </DialogDescription>
        </DialogHeader>

        <FormProvider {...form}>
          <form
            className="flex flex-col gap-6"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FieldGroup className="gap-5">
              <EntryTypeField disabled={isPending} />
              <div className="grid gap-5 sm:grid-cols-2">
                <LedgerTextField
                  name="occurredOn"
                  label="날짜"
                  type="date"
                  disabled={isPending}
                />
                <CategoryField options={categoryOptions} disabled={isPending} />
              </div>
              <LedgerTextField
                name="title"
                label="내용"
                placeholder="예: 주말 장보기"
                disabled={isPending}
              />
              <LedgerTextField
                name="amount"
                label="금액"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                placeholder="0"
                disabled={isPending}
              />
              <OptionField
                name="paymentMethod"
                label="결제수단"
                options={categoryOptions.payment}
                disabled={isPending}
              />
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
                {isPending
                  ? editing
                    ? '수정 중...'
                    : '추가 중...'
                  : editing
                    ? '수정 저장'
                    : '내역 추가'}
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
  options: LedgerCategoryOptions;
  disabled: boolean;
}) {
  const { control } = useFormContext<CreateLedgerEntryFormInput>();
  const type = useWatch({ control, name: 'type' });
  return (
    <OptionField
      key={type}
      label="카테고리"
      name="category"
      options={options[type]}
      disabled={disabled}
    />
  );
}

function OptionField({
  name,
  label,
  options,
  disabled,
}: {
  name: 'category' | 'paymentMethod';
  label: string;
  options: string[];
  disabled: boolean;
}) {
  const { control } = useFormContext<CreateLedgerEntryFormInput>();
  const { field, fieldState } = useController({ control, name });
  const value = typeof field.value === 'string' ? field.value : '';
  const [custom, setCustom] = useState(false);
  const optional = name === 'paymentMethod';
  const archived = value && !custom && !options.includes(value);
  const id = `ledger-${name}`;
  return (
    <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
      <FieldLabel htmlFor={id}>
        {label}
        {optional ? ' (선택)' : ''}
      </FieldLabel>
      <Select
        value={
          custom ? 'custom' : value ? `option:${value}` : optional ? 'none' : ''
        }
        onValueChange={(next) => {
          setCustom(next === 'custom');
          field.onChange(next.startsWith('option:') ? next.slice(7) : '');
        }}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className="w-full min-w-0"
          aria-invalid={fieldState.invalid}
        >
          <SelectValue placeholder={`${label} 선택`} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {optional && <SelectItem value="none">미지정</SelectItem>}
            {archived && (
              <SelectItem value={`option:${value}`}>
                {value} (삭제됨)
              </SelectItem>
            )}
            {options.map((option) => (
              <SelectItem key={option} value={`option:${option}`}>
                {option}
              </SelectItem>
            ))}
            <SelectItem value="custom">새 {label} 입력…</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
      {custom && (
        <Input
          {...field}
          value={value}
          maxLength={40}
          aria-label={`새 ${label} 이름`}
          placeholder={`새 ${label} 이름`}
          disabled={disabled}
          aria-invalid={fieldState.invalid}
        />
      )}
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}

function EntryTypeField({ disabled }: { disabled: boolean }) {
  const { register, setValue, clearErrors } =
    useFormContext<CreateLedgerEntryFormInput>();
  const typeField = register('type', {
    onChange: () => {
      setValue('category', '', { shouldDirty: true });
      clearErrors('category');
    },
  });

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 text-sm font-medium">구분</legend>
      <div className="bg-muted grid grid-cols-2 gap-1 rounded-lg p-1">
        {(['expense', 'income'] as const).map((type) => (
          <label key={type} className="cursor-pointer">
            <input
              type="radio"
              className="peer sr-only"
              {...typeField}
              value={type}
            />
            <span
              className={`text-muted-foreground peer-checked:bg-background flex h-9 items-center justify-center rounded-md text-sm font-medium peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${type === 'expense' ? 'peer-checked:text-negative' : 'peer-checked:text-positive'}`}
            >
              {type === 'expense' ? '지출' : '수입'}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function LedgerTextField({
  name,
  label,
  disabled,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, 'name'> & {
  name: TextFieldName;
  label: string;
  disabled: boolean;
}) {
  const { control } = useFormContext<CreateLedgerEntryFormInput>();
  const { field, fieldState } = useController({ control, name });
  const value =
    typeof field.value === 'string' || typeof field.value === 'number'
      ? field.value
      : '';

  return (
    <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
      <FieldLabel htmlFor={`ledger-${name}`}>{label}</FieldLabel>
      <Input
        id={`ledger-${name}`}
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
  const { control } = useFormContext<CreateLedgerEntryFormInput>();
  const { field, fieldState } = useController({ control, name: 'memo' });
  const value = typeof field.value === 'string' ? field.value : '';

  return (
    <Field data-invalid={fieldState.invalid} data-disabled={disabled}>
      <FieldLabel htmlFor="ledger-memo">메모</FieldLabel>
      <Textarea
        id="ledger-memo"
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
  entry: LedgerEntry | undefined,
  defaultOccurredOn: string,
): CreateLedgerEntryFormInput {
  return {
    type: entry?.type ?? 'expense',
    occurredOn: entry?.occurredOn ?? defaultOccurredOn,
    category: entry?.category ?? '',
    paymentMethod: entry?.paymentMethod ?? '',
    title: entry?.title ?? '',
    amount: entry?.amount ?? '',
    memo: entry?.memo ?? '',
  };
}
