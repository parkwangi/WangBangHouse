import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import { createBudgetItemSchema } from '@repo/api/wedding/budget/schema';

import {
  createBudgetItem,
  deleteBudgetItem,
  getWeddingBudgetPageData,
} from '@/server/wedding/budget';
import { storeBudgetContract } from '@/server/wedding/budget/contracts';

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
    const budgetItem = await createBudgetItem(parsed.data);

    if (contractFile instanceof File) {
      try {
        const contract = await storeBudgetContract(budgetItem.id, contractFile);
        budgetItem.contractDocumentId = contract?.id ?? null;
        budgetItem.contractFileName = contract?.original_file_name ?? null;
      } catch (error) {
        await deleteBudgetItem(budgetItem.id);
        throw error;
      }
    }

    revalidatePath('/wedding/budget');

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

function getBudgetInput(formData: FormData) {
  return {
    category: formData.get('category'),
    title: formData.get('title'),
    estimatedAmount: formData.get('estimatedAmount'),
    contractedAmount: formData.get('contractedAmount'),
    paidAmount: formData.get('paidAmount'),
    paymentDueDate: formData.get('paymentDueDate'),
    balanceDueDate: formData.get('balanceDueDate'),
    memo: formData.get('memo'),
  };
}

function validateContractFile(file: File) {
  const allowedTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);

  if (!allowedTypes.has(file.type)) {
    return '계약서는 PDF, JPG, PNG 파일만 첨부할 수 있습니다.';
  }

  if (file.size > 10 * 1024 * 1024) {
    return '계약서 파일은 10MB 이하만 첨부할 수 있습니다.';
  }

  return null;
}
