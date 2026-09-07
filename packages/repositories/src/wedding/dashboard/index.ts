import 'server-only';

import type {
  DashboardBalance,
  DashboardScheduleItem,
  WeddingDashboardData,
} from '@repo/api/wedding/dashboard/types';
import { getDday } from '@repo/api/wedding/shared/date';

import { getBudgetItems, summarizeBudgetItems } from '../budget';
import { getWeddingScheduleItems } from '../plan';

export async function getWeddingDashboardData(): Promise<WeddingDashboardData> {
  const [budgetItems, scheduleItems] = await Promise.all([
    getBudgetItems(),
    getWeddingScheduleItems(),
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

  return {
    ...summarizeBudgetItems(budgetItems),
    upcomingScheduleItems,
    upcomingBalances,
  };
}
