export type LedgerEntryType = 'income' | 'expense';

export interface LedgerEntry {
  id: string;
  type: LedgerEntryType;
  occurredOn: string;
  category: string;
  title: string;
  amount: number;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerSummary {
  incomeAmount: number;
  expenseAmount: number;
  balanceAmount: number;
}

export interface LedgerCategoryOptions {
  income: string[];
  expense: string[];
}

export interface HouseholdLedgerPageData {
  month: string;
  entries: LedgerEntry[];
  summary: LedgerSummary;
  categoryOptions: LedgerCategoryOptions;
}

export type { PrivateOwner } from '@repo/validator/household/ledger';
