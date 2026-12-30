import type { HouseholdLedgerPageData } from '@repo/api/household/ledger/types';
import { ledgerMonthSchema } from '@repo/validator/household/ledger';

import { getApiErrorMessage } from '~/api/error';
import { getBudget } from '~/application/household/budget';
import { getLedgerPageData } from '~/application/household/ledger';
import { sharedLimit } from '~/lib/budget';
import { HouseholdLedgerPage } from './_components/ledger-page';

export const dynamic = 'force-dynamic';

interface LedgerPageProps {
  searchParams: Promise<{ month?: string | string[] }>;
}

export default async function LedgerPage({ searchParams }: LedgerPageProps) {
  const requestedMonth = (await searchParams).month;
  const parsedMonth = ledgerMonthSchema.safeParse(
    typeof requestedMonth === 'string' ? requestedMonth : undefined,
  );
  const month = parsedMonth.success ? parsedMonth.data : getCurrentMonth();
  const [result, limit] = await Promise.all([
    loadLedgerPageData(month),
    getBudget()
      .then((budget) => (budget ? sharedLimit(budget) : null))
      .catch(() => undefined),
  ]);

  return <HouseholdLedgerPage key={month} limit={limit} {...result} />;
}

async function loadLedgerPageData(month: string): Promise<{
  data: HouseholdLedgerPageData;
  setupError: string | null;
}> {
  try {
    return { data: await getLedgerPageData(month), setupError: null };
  } catch (error) {
    return {
      data: {
        month,
        entries: [],
        summary: { incomeAmount: 0, expenseAmount: 0, balanceAmount: 0 },
        categoryOptions: { income: [], expense: [] },
      },
      setupError: await getApiErrorMessage(
        error,
        '가계부 저장 파일을 불러오지 못했습니다.',
      ),
    };
  }
}

function getCurrentMonth() {
  return new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
  });
}
