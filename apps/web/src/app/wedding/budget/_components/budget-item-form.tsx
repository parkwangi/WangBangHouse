'use client';

import type { UseFormRegisterReturn } from 'react-hook-form';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Plus, WalletCards, X } from 'lucide-react';
import { useForm } from 'react-hook-form';

import type {
  CreateBudgetItemFormInput,
  CreateBudgetItemInput,
} from '@repo/api/wedding/budget/schema';
import { createBudgetItemSchema } from '@repo/api/wedding/budget/schema';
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

import { weddingBudgetApi } from '@/api/client/budget';
import { getApiErrorMessage } from '@/api/error';

const categoryOptions = [
  '예식장',
  '스튜디오',
  '드레스',
  '메이크업',
  '예물·예단',
  '신혼여행',
  '혼수',
  '기타',
];

const defaultValues: CreateBudgetItemFormInput = {
  category: '',
  title: '',
  estimatedAmount: '',
  contractedAmount: '',
  paidAmount: '',
  paymentDueDate: '',
  balanceDueDate: '',
  memo: '',
};

export function BudgetItemForm({ disabled = false }: { disabled?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [contractFile, setContractFile] = useState<File | null>(null);
  const [contractError, setContractError] = useState<string | null>(null);

  const form = useForm<
    CreateBudgetItemFormInput,
    unknown,
    CreateBudgetItemInput
  >({
    resolver: zodResolver(createBudgetItemSchema),
    defaultValues,
  });

  function changeOpen(nextOpen: boolean) {
    if (isPending) return;
    setOpen(nextOpen);
    if (!nextOpen) {
      form.reset(defaultValues);
      setFormMessage(null);
      setContractFile(null);
      setContractError(null);
    }
  }

  function onSubmit(input: CreateBudgetItemInput) {
    setFormMessage(null);

    startTransition(async () => {
      const result = await weddingBudgetApi
        .createBudgetItem(input, contractFile ?? undefined)
        .catch(async (error: unknown) => ({
          ok: false as const,
          message: await getApiErrorMessage(
            error,
            '예산 항목을 추가하지 못했습니다.',
          ),
        }));

      if (!result.ok) {
        setFormMessage(result.message ?? '예산 항목을 추가하지 못했습니다.');
        return;
      }

      form.reset(defaultValues);
      setContractFile(null);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button disabled={disabled}>
          <Plus className="size-4" aria-hidden="true" />
          예산 추가
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <WalletCards className="text-primary size-5" aria-hidden="true" />
            예산 항목 추가
          </DialogTitle>
          <DialogDescription>
            예상 금액부터 결제 현황까지 한 항목으로 기록합니다.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
          <p className="text-muted-foreground text-xs">
            <span className="text-destructive">*</span> 표시는 필수 항목입니다.
          </p>

          <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
            <Field
              label="카테고리"
              required
              error={form.formState.errors.category?.message}
            >
              <select
                {...form.register('category')}
                className="border-input bg-background focus-visible:ring-ring/50 h-10 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
                disabled={isPending}
                aria-required="true"
                aria-invalid={Boolean(form.formState.errors.category)}
              >
                <option value="">선택</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="항목명"
              required
              error={form.formState.errors.title?.message}
            >
              <Input
                {...form.register('title')}
                placeholder="예: 본식 대관료"
                disabled={isPending}
                aria-required="true"
                aria-invalid={Boolean(form.formState.errors.title)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <AmountField
              label="예상 금액"
              required
              registration={form.register('estimatedAmount')}
              error={form.formState.errors.estimatedAmount?.message}
              disabled={isPending}
            />
            <AmountField
              label="계약 금액"
              registration={form.register('contractedAmount')}
              error={form.formState.errors.contractedAmount?.message}
              disabled={isPending}
            />
            <AmountField
              label="결제 완료"
              registration={form.register('paidAmount')}
              error={form.formState.errors.paidAmount?.message}
              disabled={isPending}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="다음 결제일"
              optional
              error={form.formState.errors.paymentDueDate?.message}
            >
              <Input
                type="date"
                {...form.register('paymentDueDate')}
                disabled={isPending}
                aria-invalid={Boolean(form.formState.errors.paymentDueDate)}
              />
            </Field>
            <Field
              label="잔금 결제일"
              optional
              error={form.formState.errors.balanceDueDate?.message}
            >
              <Input
                type="date"
                {...form.register('balanceDueDate')}
                disabled={isPending}
                aria-invalid={Boolean(form.formState.errors.balanceDueDate)}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="비고"
              optional
              error={form.formState.errors.memo?.message}
            >
              <Textarea
                {...form.register('memo')}
                rows={4}
                placeholder="견적 조건이나 확인할 내용"
                disabled={isPending}
                className="min-h-24 resize-none"
                aria-invalid={Boolean(form.formState.errors.memo)}
              />
            </Field>

            <Field label="계약서" optional error={contractError ?? undefined}>
              <div className="border-input flex min-h-24 flex-col justify-center rounded-md border border-dashed p-3">
                {contractFile ? (
                  <div className="flex items-center gap-3">
                    <FileText
                      className="text-muted-foreground size-5 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {contractFile.name}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {formatFileSize(contractFile.size)}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setContractFile(null);
                      }}
                      disabled={isPending}
                    >
                      <X className="size-4" aria-hidden="true" />
                      <span className="sr-only">계약서 제거</span>
                    </Button>
                  </div>
                ) : (
                  <Input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    disabled={isPending}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      const error = file ? validateContractFile(file) : null;
                      setContractError(error);
                      setContractFile(error ? null : file);
                    }}
                    aria-invalid={Boolean(contractError)}
                  />
                )}
                <p className="text-muted-foreground mt-2 text-xs">
                  PDF, JPG, PNG · 최대 10MB
                </p>
              </div>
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

          <div className="flex justify-end gap-2">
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
              <Plus className="size-4" aria-hidden="true" />
              {isPending ? '추가 중...' : '예산 항목 추가'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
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

function AmountField({
  label,
  required = false,
  registration,
  error,
  disabled,
}: {
  label: string;
  required?: boolean;
  registration: UseFormRegisterReturn;
  error?: string;
  disabled: boolean;
}) {
  return (
    <Field label={label} required={required} optional={!required} error={error}>
      <div className="relative">
        <Input
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          placeholder="0"
          {...registration}
          disabled={disabled}
          className="pr-8 text-right"
          aria-required={required ? 'true' : undefined}
          aria-invalid={Boolean(error)}
        />
        <span className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm">
          원
        </span>
      </div>
    </Field>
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
  children: React.ReactNode;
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
