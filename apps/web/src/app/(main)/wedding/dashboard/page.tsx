import type { WeddingDashboardData } from '@repo/api/wedding/dashboard/types';
import { emptyWeddingSettings } from '@repo/api/wedding/settings/schema';

import { getApiErrorMessage } from '~/api/error';
import { DashboardDesktopPage } from '~/app/(main)/wedding/dashboard/_components/desktop-page';
import { getWeddingDashboardPageData } from '~/application/wedding/dashboard';

export const dynamic = 'force-dynamic';

interface DashboardPageData {
  data: WeddingDashboardData;
  setupError: string | null;
}

const emptyDashboardData: WeddingDashboardData = {
  settings: emptyWeddingSettings,
  weddingDday: null,
  budgetProgressPercent: null,
  budgetAvailableAmount: null,
  totalContractedAmount: 0,
  totalPaidAmount: 0,
  remainingAmount: 0,
  upcomingScheduleItems: [],
  upcomingBalances: [],
};

export default async function WeddingDashboardPage() {
  const pageData = await getDashboardPageData();

  return <DashboardDesktopPage {...pageData} />;
}

async function getDashboardPageData(): Promise<DashboardPageData> {
  try {
    const data = await getWeddingDashboardPageData();

    return {
      data,
      setupError: null,
    };
  } catch (error) {
    return {
      data: emptyDashboardData,
      setupError: await getApiErrorMessage(
        error,
        'Dashboard 데이터를 불러오지 못했습니다.',
      ),
    };
  }
}
