import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';

import {
  createLedgerEntrySchema,
  deleteLedgerEntrySchema,
  ledgerMonthSchema,
  updateLedgerEntrySchema,
} from '@repo/validator/household/ledger';

import {
  createLedgerEntry,
  deleteLedgerEntry,
  getLedgerPageData,
  updateLedgerEntry,
} from '~/application/household/ledger';

export async function GET(request: Request) {
  const month = new URL(request.url).searchParams.get('month');
  const parsed = ledgerMonthSchema.safeParse(month);

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  try {
    return NextResponse.json(await getLedgerPageData(parsed.data));
  } catch (error) {
    return serverError(error, '가계부를 불러오지 못했습니다.');
  }
}

export async function POST(request: Request) {
  const parsed = createLedgerEntrySchema.safeParse(await request.json());

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  try {
    const entry = await createLedgerEntry(parsed.data);
    revalidateLedger();
    return NextResponse.json({ ok: true, data: entry });
  } catch (error) {
    return serverError(error, '가계부 내역을 추가하지 못했습니다.');
  }
}

export async function PUT(request: Request) {
  const parsed = updateLedgerEntrySchema.safeParse(await request.json());

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  try {
    const entry = await updateLedgerEntry(parsed.data);
    revalidateLedger();
    return NextResponse.json({ ok: true, data: entry });
  } catch (error) {
    return serverError(error, '가계부 내역을 수정하지 못했습니다.');
  }
}

export async function DELETE(request: Request) {
  const parsed = deleteLedgerEntrySchema.safeParse(await request.json());

  if (!parsed.success) {
    return invalidInput(parsed.error);
  }

  try {
    await deleteLedgerEntry(parsed.data.id);
    revalidateLedger();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError(error, '가계부 내역을 삭제하지 못했습니다.');
  }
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

function serverError(error: unknown, fallbackMessage: string) {
  return NextResponse.json(
    {
      ok: false,
      message: error instanceof Error ? error.message : fallbackMessage,
    },
    { status: 500 },
  );
}

function revalidateLedger() {
  revalidatePath('/ledger/shared');
}
