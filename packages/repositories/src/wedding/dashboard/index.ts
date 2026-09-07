import 'server-only';

import type {
  DashboardBalance,
  DashboardScheduleItem,
  WeddingDashboardData,
} from '@repo/api/wedding/dashboard/types';
import { getDday } from '@repo/api/wedding/shared/date';

import { getBudgetItems, summarizeBudgetItems } from '../budget';
import { getWeddingScheduleItems } from '../plan';
import { getWeddingSettings } from '../settings';

export async function getWeddingDashboardData(): Promise<WeddingDashboardData> {
  const [budgetItems, scheduleItems, settings] = await Promise.all([
    getBudgetItems(),
    getWeddingScheduleItems(),
    getWeddingSettings(),
  ]);
  const upcomingScheduleItems = scheduleItems
    .filter((item) => (getDday(item.scheduledDate) ?? -1) >= 0)
    .slice(0, 5)
    .map<DashboardScheduleItem>((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      scheduledDate: item.scheduledDate,
      dday: getDday(item.scheduledDate),
    }));
  const upcomingBalances = budgetItems
    .filter((item) => item.remainingDueOn !== null && item.remainingAmount > 0)
    .map<DashboardBalance>((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      vendorName: item.vendorName,
      dueOn: item.remainingDueOn ?? '',
      remainingAmount: item.remainingAmount,
    }))
    .toSorted((left, right) => left.dueOn.localeCompare(right.dueOn))
    .slice(0, 5);

  const summary = summarizeBudgetItems(budgetItems);
  return {
    ...summary,
    settings,
    weddingDday: getWeddingDday(settings.weddingDate),
    budgetProgressPercent:
      settings.targetBudget === null
        ? null
        : (summary.totalContractedAmount / settings.targetBudget) * 100,
    budgetAvailableAmount:
      settings.targetBudget === null
        ? null
        : settings.targetBudget - summary.totalContractedAmount,
    upcomingScheduleItems,
    upcomingBalances,
  };
}

function getWeddingDday(date: string | null) {
  if (date === null) return null;
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return Math.round(
    (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
      86_400_000,
  );
}
