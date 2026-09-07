import 'server-only';

import type {
  CreateBudgetItemInput,
  UpdateBudgetItemInput,
} from '@repo/validator/wedding/budget';
import {
  completeBudgetItemPayment,
  createBudgetItem,
  deleteBudgetItem,
  getBudgetItems,
  getBudgetSummary,
  updateBudgetItem,
} from '@repo/repositories/wedding/budget';
import {
  readBudgetContract,
  storeBudgetContract,
} from '@repo/repositories/wedding/budget/contracts';

export async function getWeddingBudgetPageData() {
  const [items, summary] = await Promise.all([
    getBudgetItems(),
    getBudgetSummary(),
  ]);

  return { items, summary };
}

export async function createWeddingBudgetItem(
  input: CreateBudgetItemInput,
  contractFile?: File,
) {
  const budgetItem = await createBudgetItem(input);

  if (!contractFile) return budgetItem;

  try {
    const contract = await storeBudgetContract(budgetItem.id, contractFile);

    return {
      ...budgetItem,
      contractId: contract.id,
      contractFileName: contract.original_file_name,
    };
  } catch (error) {
    await deleteBudgetItem(budgetItem.id);
    throw error;
  }
}

export function updateWeddingBudgetItem(input: UpdateBudgetItemInput) {
  return updateBudgetItem(input);
}

export function deleteWeddingBudgetItem(budgetItemId: string) {
  return deleteBudgetItem(budgetItemId);
}

export function completeWeddingBudgetItemPayment(budgetItemId: string) {
  return completeBudgetItemPayment(budgetItemId);
}

export function getWeddingBudgetContract(documentId: string) {
  return readBudgetContract(documentId);
}
