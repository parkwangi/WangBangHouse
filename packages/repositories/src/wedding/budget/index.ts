import 'server-only';

import { randomUUID } from 'node:crypto';

import type {
  BudgetItem,
  BudgetSummary,
  WeddingBudgetCategory,
} from '@repo/api/wedding/budget/types';

import { weddingFileRepository } from '../file-repository';

interface BudgetItemParams {
  vendorName?: string;
  category: WeddingBudgetCategory;
  title: string;
  contractedAmount: number;
  paidAmount: number;
  contractedOn?: string;
  remainingDueOn?: string;
  memo?: string;
}

interface UpdateBudgetItemParams extends BudgetItemParams {
  budgetItemId: string;
}

export async function getBudgetItems(): Promise<BudgetItem[]> {
  const file = await weddingFileRepository.read();
  return file.budgetItems
    .map(recalculateBudgetItem)
    .toSorted((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function createBudgetItem(params: BudgetItemParams) {
  return weddingFileRepository.mutate((file) => {
    assertPaidAmount(params.paidAmount, params.contractedAmount);
    const timestamp = new Date().toISOString();
    const item: BudgetItem = recalculateBudgetItem({
      id: randomUUID(),
      vendorName: params.vendorName ?? null,
      category: params.category,
      title: params.title,
      contractedAmount: params.contractedAmount,
      contractedOn: params.contractedOn ?? null,
      paidAmount: params.paidAmount,
      remainingAmount: 0,
      remainingDueOn: params.remainingDueOn ?? null,
      memo: params.memo ?? null,
      contractId: null,
      contractFileName: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    file.budgetItems.push(item);
    return item;
  });
}

export function updateBudgetItem(params: UpdateBudgetItemParams) {
  return weddingFileRepository.mutate((file) => {
    const index = file.budgetItems.findIndex(
      (item) => item.id === params.budgetItemId,
    );
    const current = file.budgetItems[index];
    if (!current) throw new Error('비용 항목을 찾을 수 없습니다.');
    assertPaidAmount(params.paidAmount, params.contractedAmount);

    const item = recalculateBudgetItem({
      ...current,
      vendorName: params.vendorName ?? null,
      category: params.category,
      title: params.title,
      contractedAmount: params.contractedAmount,
      contractedOn: params.contractedOn ?? null,
      paidAmount: params.paidAmount,
      remainingDueOn: params.remainingDueOn ?? null,
      memo: params.memo ?? null,
      updatedAt: new Date().toISOString(),
    });
    file.budgetItems[index] = item;
    return item;
  });
}

export function completeBudgetItemPayment(budgetItemId: string) {
  return weddingFileRepository.mutate((file) => {
    const index = file.budgetItems.findIndex((item) => item.id === budgetItemId);
    const current = file.budgetItems[index];
    if (!current) throw new Error('비용 항목을 찾을 수 없습니다.');

    const item = recalculateBudgetItem({
      ...current,
      paidAmount: current.contractedAmount,
      remainingDueOn: null,
      updatedAt: new Date().toISOString(),
    });
    file.budgetItems[index] = item;
    return item;
  });
}

export function deleteBudgetItem(budgetItemId: string) {
  return weddingFileRepository.mutate((file) => {
    const index = file.budgetItems.findIndex((item) => item.id === budgetItemId);
    if (index === -1) throw new Error('비용 항목을 찾을 수 없습니다.');
    file.budgetItems.splice(index, 1);
    file.contracts = file.contracts.filter(
      (contract) => contract.budgetItemId !== budgetItemId,
    );
  });
}

export async function getBudgetSummary(): Promise<BudgetSummary> {
  return summarizeBudgetItems(await getBudgetItems());
}

export function summarizeBudgetItems(items: BudgetItem[]): BudgetSummary {
  return items.reduce<BudgetSummary>(
    (summary, item) => ({
      totalContractedAmount:
        summary.totalContractedAmount + item.contractedAmount,
      totalPaidAmount: summary.totalPaidAmount + item.paidAmount,
      remainingAmount: summary.remainingAmount + item.remainingAmount,
    }),
    {
      totalContractedAmount: 0,
      totalPaidAmount: 0,
      remainingAmount: 0,
    },
  );
}

function recalculateBudgetItem(item: BudgetItem): BudgetItem {
  return {
    ...item,
    remainingAmount: Math.max(item.contractedAmount - item.paidAmount, 0),
    remainingDueOn:
      item.paidAmount >= item.contractedAmount ? null : item.remainingDueOn,
  };
}

function assertPaidAmount(paidAmount: number, contractedAmount: number) {
  if (paidAmount > contractedAmount) {
    throw new Error('지급한 금액은 계약 금액을 초과할 수 없습니다.');
  }
}
