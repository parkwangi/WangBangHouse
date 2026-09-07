import type { WeddingSettings } from '../settings/types';

export interface DashboardScheduleItem {
  id: string;
  title: string;
  category: string;
  scheduledDate: string | null;
  dday: number | null;
}

export interface DashboardBalance {
  id: string;
  title: string;
  category: string;
  vendorName: string | null;
  dueOn: string;
  remainingAmount: number;
}

export interface WeddingDashboardData {
  settings: WeddingSettings;
  weddingDday: number | null;
  budgetProgressPercent: number | null;
  budgetAvailableAmount: number | null;
  totalContractedAmount: number;
  totalPaidAmount: number;
  remainingAmount: number;
  upcomingScheduleItems: DashboardScheduleItem[];
  upcomingBalances: DashboardBalance[];
}
