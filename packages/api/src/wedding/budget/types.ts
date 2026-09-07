import type { weddingBudgetCategories } from '@repo/validator/wedding/budget';

export type WeddingBudgetCategory = (typeof weddingBudgetCategories)[number];

export interface BudgetItem {
  id: string;
  vendorName: string | null;
  category: WeddingBudgetCategory;
  title: string;
  contractedAmount: number;
  contractedOn: string | null;
  paidAmount: number;
  remainingAmount: number;
  remainingDueOn: string | null;
  memo: string | null;
  contractId: string | null;
  contractFileName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetSummary {
  totalContractedAmount: number;
  totalPaidAmount: number;
  remainingAmount: number;
}
