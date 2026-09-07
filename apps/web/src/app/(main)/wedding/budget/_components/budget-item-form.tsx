'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Pencil, Plus, WalletCards, X } from 'lucide-react';
import {
  FormProvider,
  useController,
  useForm,
  useFormContext,
  useFormState,
} from 'react-hook-form';

import type { BudgetItem } from '@repo/api/wedding/budget/types';
import type {
  UpdateBudgetItemFormInput,
  UpdateBudgetItemInput,
} from '@repo/validator/wedding/budget';
import { Alert, AlertDescription } from '@repo/ui/components/alert';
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
  FieldDescription,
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
import {
  updateBudgetItemSchema,
  weddingBudgetCategories,
} from '@repo/validator/wedding/budget';

import { weddingBudgetApi } from '~/api/client/budget';
import { getApiErrorMessage } from '~/api/error';

interface BudgetItemFormProps {
  disabled?: boolean;
  item?: BudgetItem;
}

export function BudgetItemForm({
  disabled = false,
  item,
}: BudgetItemFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [contractFile, setContractFile] = useState<File | null>(null);
  const [contractError, setContractError] = useState<string | null>(null);
  const form = useForm<
    UpdateBudgetItemFormInput,
    unknown,
    UpdateBudgetItemInput
  >({
    resolver: zodResolver(updateBudgetItemSchema),
    mode: 'onChange',
    defaultValues: getDefaultValues(item),
  });

  function changeOpen(nextOpen: boolean) {
    if (isPending) return;
    if (nextOpen) setOpen(true);
    else closeAndReset();
  }

  function closeAndReset() {
    setOpen(false);
    form.reset(getDefaultValues(item));
    setFormMessage(null);
    setContractFile(null);
    setContractError(null);
  }

  function onSubmit(input: UpdateBudgetItemInput) {
    setFormMessage(null);
    startTransition(async () => {
      const result = await (
        item
          ? weddingBudgetApi.updateBudgetItem(input)
          : weddingBudgetApi.createBudgetItem(input, contractFile ?? undefined)
      ).catch(async (error: unknown) => ({
        ok: false as const,
        message: await getApiErrorMessage(
          error,
          item
            ? '예산 항목을 수정하지 못했습니다.'
            : '예산 항목을 추가하지 못했습니다.',
        ),
      }));

      if (!result.ok) {
        setFormMessage(result.message ?? '예산 항목을 저장하지 못했습니다.');
        return;
      }

      closeAndReset();
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          disabled={disabled}
          variant={item ? 'outline' : 'default'}
          size={item ? 'sm' : 'default'}
        >
          {item ? (
            <Pencil data-icon="inline-start" aria-hidden="true" />
          ) : (
            <Plus data-icon="inline-start" aria-hidden="true" />
          )}
          {item ? '항목 수정' : '비용 추가'}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <WalletCards aria-hidden="true" />
            {item ? '비용 항목 수정' : '비용 항목 추가'}
          </DialogTitle>
          <DialogDescription>
            계약 금액과 이미 지급한 계약금, 남은 잔금을 함께 기록합니다.
          </DialogDescription>
        </DialogHeader>

        <FormProvider {...form}>
          <form
            className="flex flex-col gap-5"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <IdentityFields disabled={isPending} />
            <AmountFields disabled={isPending} />
            <MemoField disabled={isPending} />
            {item ? null : (
              <ContractField
                disabled={isPending}
                file={contractFile}
                error={contractError}
                onFileChange={(file, error) => {
                  setContractFile(file);
                  setContractError(error);
                }}
              />
            )}
            {formMessage ? (
              <Alert variant="destructive">
                <AlertDescription>{formMessage}</AlertDescription>
              </Alert>
            ) : null}
            <SubmitFooter
              editing={Boolean(item)}
              pending={isPending}
              onCancel={() => {
                changeOpen(false);
              }}
            />
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

function IdentityFields({ disabled }: { disabled: boolean }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<UpdateBudgetItemFormInput>();

  return (
    <FieldGroup className="grid gap-4 sm:grid-cols-3">
      <CategoryField disabled={disabled} />
      <Field data-invalid={Boolean(errors.title)}>
        <FieldLabel htmlFor="budget-title">항목명 *</FieldLabel>
        <Input
          id="budget-title"
          placeholder="예: 본식 대관료"
          {...register('title')}
          disabled={disabled}
          aria-invalid={Boolean(errors.title)}
        />
        <FieldError errors={[errors.title]} />
      </Field>
      <Field data-invalid={Boolean(errors.vendorName)}>
        <FieldLabel htmlFor="budget-vendor-name">업체명</FieldLabel>
        <Input
          id="budget-vendor-name"
          placeholder="예: 행복웨딩홀"
          {...register('vendorName')}
          disabled={disabled}
          aria-invalid={Boolean(errors.vendorName)}
        />
        <FieldError errors={[errors.vendorName]} />
      </Field>
    </FieldGroup>
  );
}

function CategoryField({ disabled }: { disabled: boolean }) {
  const { field, fieldState } = useController<UpdateBudgetItemFormInput>({
    name: 'category',
  });

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="budget-category">카테고리 *</FieldLabel>
      <Select
        value={typeof field.value === 'string' ? field.value : undefined}
        onValueChange={field.onChange}
        disabled={disabled}
      >
        <SelectTrigger
          id="budget-category"
          aria-invalid={fieldState.invalid}
        >
          <SelectValue placeholder="카테고리 선택" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {weddingBudgetCategories.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}

function AmountFields({ disabled }: { disabled: boolean }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<UpdateBudgetItemFormInput>();

  return (
    <FieldGroup className="grid gap-4 sm:grid-cols-2">
      <Field data-invalid={Boolean(errors.contractedAmount)}>
        <FieldLabel htmlFor="budget-contracted-amount">계약 금액 *</FieldLabel>
        <Input
          id="budget-contracted-amount"
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          {...register('contractedAmount')}
          disabled={disabled}
          aria-invalid={Boolean(errors.contractedAmount)}
        />
        <FieldError errors={[errors.contractedAmount]} />
      </Field>
      <Field data-invalid={Boolean(errors.paidAmount)}>
        <FieldLabel htmlFor="budget-paid-amount">
          지급한 금액 (계약금) *
        </FieldLabel>
        <Input
          id="budget-paid-amount"
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          {...register('paidAmount')}
          disabled={disabled}
          aria-invalid={Boolean(errors.paidAmount)}
        />
        <FieldDescription>
          처음에는 이미 낸 계약금을 입력하고, 추가 지급분은 수정해주세요.
        </FieldDescription>
        <FieldError errors={[errors.paidAmount]} />
      </Field>
      <Field data-invalid={Boolean(errors.contractedOn)}>
        <FieldLabel htmlFor="budget-contracted-on">계약일</FieldLabel>
        <Input
          id="budget-contracted-on"
          type="date"
          {...register('contractedOn')}
          disabled={disabled}
          aria-invalid={Boolean(errors.contractedOn)}
        />
        <FieldError errors={[errors.contractedOn]} />
      </Field>
      <Field data-invalid={Boolean(errors.remainingDueOn)}>
        <FieldLabel htmlFor="budget-remaining-due-on">잔금 예정일</FieldLabel>
        <Input
          id="budget-remaining-due-on"
          type="date"
          {...register('remainingDueOn')}
          disabled={disabled}
          aria-invalid={Boolean(errors.remainingDueOn)}
        />
        <FieldError errors={[errors.remainingDueOn]} />
      </Field>
    </FieldGroup>
  );
}

function MemoField({ disabled }: { disabled: boolean }) {
  const {
    register,
    formState: { errors },
  } = useFormContext<UpdateBudgetItemFormInput>();

  return (
    <Field data-invalid={Boolean(errors.memo)}>
      <FieldLabel htmlFor="budget-memo">비고</FieldLabel>
      <Textarea
        id="budget-memo"
        {...register('memo')}
        rows={3}
        placeholder="견적 조건이나 확인할 내용"
        disabled={disabled}
        aria-invalid={Boolean(errors.memo)}
      />
      <FieldError errors={[errors.memo]} />
    </Field>
  );
}

function ContractField({
  disabled,
  file,
  error,
  onFileChange,
}: {
  disabled: boolean;
  file: File | null;
  error: string | null;
  onFileChange: (file: File | null, error: string | null) => void;
}) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor="budget-contract">계약서</FieldLabel>
      {file ? (
        <div className="border-input flex items-center gap-3 rounded-md border p-3">
          <FileText aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-muted-foreground text-xs">
              {formatFileSize(file.size)}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => {
              onFileChange(null, null);
            }}
            disabled={disabled}
          >
            <X aria-hidden="true" />
            <span className="sr-only">계약서 제거</span>
          </Button>
        </div>
      ) : (
        <Input
          id="budget-contract"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          disabled={disabled}
          onChange={(event) => {
            const nextFile = event.target.files?.[0] ?? null;
            const nextError = nextFile ? validateContractFile(nextFile) : null;
            onFileChange(nextError ? null : nextFile, nextError);
          }}
          aria-invalid={Boolean(error)}
        />
      )}
      <FieldDescription>PDF, JPG, PNG · 최대 10MB</FieldDescription>
      <FieldError errors={error ? [{ message: error }] : undefined} />
    </Field>
  );
}

function SubmitFooter({
  editing,
  pending,
  onCancel,
}: {
  editing: boolean;
  pending: boolean;
  onCancel: () => void;
}) {
  const { control } = useFormContext<UpdateBudgetItemFormInput>();
  const { isValid } = useFormState({ control });

  return (
    <DialogFooter>
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={pending}
      >
        취소
      </Button>
      <Button type="submit" disabled={pending || !isValid}>
        {editing ? (
          <Pencil data-icon="inline-start" aria-hidden="true" />
        ) : (
          <Plus data-icon="inline-start" aria-hidden="true" />
        )}
        {pending ? '저장 중...' : editing ? '수정 저장' : '비용 항목 추가'}
      </Button>
    </DialogFooter>
  );
}

function getDefaultValues(item?: BudgetItem): UpdateBudgetItemFormInput {
  return {
    budgetItemId: item?.id ?? 'new',
    vendorName: item?.vendorName ?? '',
    category: item?.category ?? weddingBudgetCategories[0],
    title: item?.title ?? '',
    contractedAmount: item?.contractedAmount ?? '',
    paidAmount: item?.paidAmount ?? '',
    contractedOn: item?.contractedOn ?? '',
    remainingDueOn: item?.remainingDueOn ?? '',
    memo: item?.memo ?? '',
  };
}

function validateContractFile(file: File) {
  const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);
  if (!allowedTypes.has(file.type)) return 'PDF, JPG, PNG 파일만 선택해주세요.';
  if (file.size > 10 * 1024 * 1024) return '10MB 이하 파일만 선택해주세요.';
  return null;
}

function formatFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.ceil(size / 1024)}KB`;
  return `${(size / 1024 / 1024).toFixed(1)}MB`;
}
