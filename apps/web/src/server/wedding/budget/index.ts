import 'server-only';

import type { BudgetItem, BudgetSummary } from '@repo/api/wedding/budget/types';

import { pool } from '@/server/db/pool';

interface BudgetItemRow {
  id: string;
  vendor_id: string | null;
  category: string;
  title: string;
  estimated_amount: number;
  contracted_amount: number | null;
  paid_amount: number;
  payment_due_date: string | null;
  balance_due_date: string | null;
  memo: string | null;
  contract_document_id: string | null;
  contract_file_name: string | null;
  created_at: Date;
  updated_at: Date;
}

interface BudgetSummaryRow {
  total_estimated_amount: string | null;
  total_contracted_amount: string | null;
  total_paid_amount: string | null;
  remaining_amount: string | null;
}

interface CreateBudgetItemParams {
  category: string;
  title: string;
  estimatedAmount: number;
  contractedAmount?: number;
  paidAmount: number;
  paymentDueDate?: string;
  balanceDueDate?: string;
  memo?: string;
}

export async function getWeddingBudgetPageData() {
  const [items, summary] = await Promise.all([
    getBudgetItems(),
    getBudgetSummary(),
  ]);

  return { items, summary };
}

export async function getBudgetItems() {
  const result = await pool.query<BudgetItemRow>(
    `
      select
        wbi.*,
        contract.id as contract_document_id,
        contract.original_file_name as contract_file_name
      from wedding_budget_items wbi
      left join lateral (
        select d.id, d.original_file_name
        from documents d
        where d.related_type = 'budget_item'
          and d.related_id = wbi.id
          and d.document_type = 'contract'
        order by d.created_at desc
        limit 1
      ) contract on true
      order by wbi.created_at desc
    `,
  );

  return result.rows.map(mapBudgetItemRow);
}

export async function createBudgetItem(params: CreateBudgetItemParams) {
  const result = await pool.query<BudgetItemRow>(
    `
      insert into wedding_budget_items (
        category,
        title,
        estimated_amount,
        contracted_amount,
        paid_amount,
        payment_due_date,
        balance_due_date,
        memo
      )
      values ($1, $2, $3, $4, $5, $6, $7, $8)
      returning *, null::uuid as contract_document_id, null::text as contract_file_name
    `,
    [
      params.category,
      params.title,
      params.estimatedAmount,
      params.contractedAmount ?? null,
      params.paidAmount,
      params.paymentDueDate ?? null,
      params.balanceDueDate ?? null,
      params.memo ?? null,
    ],
  );

  const item = result.rows[0];

  if (!item) {
    throw new Error('Budget item was not created.');
  }

  return mapBudgetItemRow(item);
}

export async function deleteBudgetItem(budgetItemId: string) {
  await pool.query('delete from wedding_budget_items where id = $1', [
    budgetItemId,
  ]);
}

async function getBudgetSummary(): Promise<BudgetSummary> {
  const result = await pool.query<BudgetSummaryRow>(
    `
      select
        coalesce(sum(wbi.estimated_amount), 0) as total_estimated_amount,
        coalesce(sum(wbi.contracted_amount), 0) as total_contracted_amount,
        coalesce(sum(wbi.paid_amount), 0) as total_paid_amount,
        coalesce(
          sum(
            greatest(
              coalesce(wbi.contracted_amount, wbi.estimated_amount) - wbi.paid_amount,
              0
            )
          ),
          0
        ) as remaining_amount
      from wedding_budget_items wbi
    `,
  );

  const row = result.rows[0];
  return {
    totalEstimatedAmount: Number(row?.total_estimated_amount ?? 0),
    totalContractedAmount: Number(row?.total_contracted_amount ?? 0),
    totalPaidAmount: Number(row?.total_paid_amount ?? 0),
    remainingAmount: Number(row?.remaining_amount ?? 0),
  };
}

function mapBudgetItemRow(row: BudgetItemRow): BudgetItem {
  return {
    id: row.id,
    vendorId: row.vendor_id,
    category: row.category,
    title: row.title,
    estimatedAmount: row.estimated_amount,
    contractedAmount: row.contracted_amount,
    paidAmount: row.paid_amount,
    paymentDueDate: row.payment_due_date,
    balanceDueDate: row.balance_due_date,
    memo: row.memo,
    contractDocumentId: row.contract_document_id,
    contractFileName: row.contract_file_name,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
