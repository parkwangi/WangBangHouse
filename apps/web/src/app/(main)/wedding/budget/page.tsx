import type { BudgetItem, BudgetSummary } from '@repo/api/wedding/budget/types';

import { getApiErrorMessage } from '~/api/error';
import { WeddingBudgetDesktopPage } from '~/app/(main)/wedding/budget/_components/desktop-page';
import { getWeddingBudgetPageData } from '~/application/wedding/budget';

export const dynamic = 'force-dynamic';

interface WeddingBudgetData {
  items: BudgetItem[];
  summary: BudgetSummary;
  setupError: string | null;
}

const emptySummary: BudgetSummary = {
  totalContractedAmount: 0,
  totalPaidAmount: 0,
  remainingAmount: 0,
};

export default async function WeddingBudgetPage() {
  const data = await getWeddingBudgetData();

  return <WeddingBudgetDesktopPage {...data} />;
}

async function getWeddingBudgetData(): Promise<WeddingBudgetData> {
  try {
    const data = await getWeddingBudgetPageData();

    return {
      ...data,
      setupError: null,
    };
  } catch (error) {
    return {
      items: [],
      summary: emptySummary,
      setupError: await getApiErrorMessage(
        error,
        'Budget 데이터를 불러오지 못했습니다.',
      ),
    };
  }
}
