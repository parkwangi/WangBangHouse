import 'server-only';

import type { CreateBudgetItemInput } from '@repo/validator/wedding/budget';
import {
  createBudgetItem,
  deleteBudgetItem,
  getBudgetItems,
  getBudgetSummary,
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
      contractDocumentId: contract?.id ?? null,
      contractFileName: contract?.original_file_name ?? null,
    };
  } catch (error) {
    await deleteBudgetItem(budgetItem.id);
    throw error;
  }
}

export function getWeddingBudgetContract(documentId: string) {
  return readBudgetContract(documentId);
}
