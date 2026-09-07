import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  BUDGET_CONTRACT_ALLOWED_MIME_TYPES,
  BUDGET_CONTRACT_MAX_BYTES,
} from '@repo/constants/wedding';
import {
  completeBudgetItemPaymentSchema,
  createBudgetItemSchema,
  deleteBudgetItemSchema,
  updateBudgetItemSchema,
} from '@repo/validator/wedding/budget';

import {
  completeWeddingBudgetItemPayment,
  createWeddingBudgetItem,
  deleteWeddingBudgetItem,
  getWeddingBudgetPageData,
  updateWeddingBudgetItem,
} from '~/application/wedding/budget';

export async function GET() {
  try {
    return NextResponse.json(await getWeddingBudgetPageData());
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : 'Budget 데이터를 불러오지 못했습니다.',
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const parsed = completeBudgetItemPaymentSchema.safeParse(
    await request.json(),
  );
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    const budgetItem = await completeWeddingBudgetItemPayment(
      parsed.data.budgetItemId,
    );
    revalidateBudgetPages();
    return NextResponse.json({ ok: true, data: budgetItem });
  } catch (error) {
    return mutationError(error, '지급 완료로 변경하지 못했습니다.');
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type') ?? '';
  const formData = contentType.includes('multipart/form-data')
    ? await request.formData()
    : null;
  const parsed = createBudgetItemSchema.safeParse(
    formData ? getBudgetInput(formData) : await request.json(),
  );

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: '입력값을 확인해주세요.',
        errors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  const contractFile = formData?.get('contractFile');
  if (contractFile instanceof File) {
    const fileError = validateContractFile(contractFile);
    if (fileError) {
      return NextResponse.json(
        { ok: false, message: fileError },
        { status: 400 },
      );
    }
  }

  try {
    const budgetItem = await createWeddingBudgetItem(
      parsed.data,
      contractFile instanceof File ? contractFile : undefined,
    );

    revalidateBudgetPages();

    return NextResponse.json({ ok: true, data: budgetItem });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : '예산 항목을 추가하지 못했습니다.',
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  const parsed = updateBudgetItemSchema.safeParse(await request.json());
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    const budgetItem = await updateWeddingBudgetItem(parsed.data);
    revalidateBudgetPages();
    return NextResponse.json({ ok: true, data: budgetItem });
  } catch (error) {
    return mutationError(error, '예산 항목을 수정하지 못했습니다.');
  }
}

export async function DELETE(request: Request) {
  const parsed = deleteBudgetItemSchema.safeParse(await request.json());
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await deleteWeddingBudgetItem(parsed.data.budgetItemId);
    revalidateBudgetPages();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return mutationError(error, '예산 항목을 삭제하지 못했습니다.');
  }
}

function getBudgetInput(formData: FormData) {
  return {
    vendorName: getOptionalFormValue(formData, 'vendorName'),
    category: formData.get('category'),
    title: formData.get('title'),
    contractedAmount: formData.get('contractedAmount'),
    paidAmount: formData.get('paidAmount'),
    contractedOn: getOptionalFormValue(formData, 'contractedOn'),
    remainingDueOn: getOptionalFormValue(formData, 'remainingDueOn'),
    memo: getOptionalFormValue(formData, 'memo'),
  };
}

function getOptionalFormValue(formData: FormData, name: string) {
  return formData.get(name) ?? undefined;
}

function invalidInput(error: z.ZodError) {
  return NextResponse.json(
    {
      ok: false,
      message: '입력값을 확인해주세요.',
      errors: z.flattenError(error).fieldErrors,
    },
    { status: 400 },
  );
}

function mutationError(error: unknown, fallback: string) {
  return NextResponse.json(
    {
      ok: false,
      message: error instanceof Error ? error.message : fallback,
    },
    { status: 500 },
  );
}

function revalidateBudgetPages() {
  revalidatePath('/wedding/budget');
  revalidatePath('/wedding/dashboard');
}

function validateContractFile(file: File) {
  const allowedTypes = new Set<string>(BUDGET_CONTRACT_ALLOWED_MIME_TYPES);

  if (!allowedTypes.has(file.type)) {
    return '계약서는 PDF, JPG, PNG 파일만 첨부할 수 있습니다.';
  }

  if (file.size > BUDGET_CONTRACT_MAX_BYTES) {
    return '계약서 파일은 10MB 이하만 첨부할 수 있습니다.';
  }

  return null;
}
