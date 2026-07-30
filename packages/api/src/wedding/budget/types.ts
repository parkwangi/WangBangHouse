export interface BudgetItem {
  id: string;
  vendorId: string | null;
  category: string;
  title: string;
  estimatedAmount: number;
  contractedAmount: number | null;
  paidAmount: number;
  paymentDueDate: string | null;
  balanceDueDate: string | null;
  memo: string | null;
  contractDocumentId: string | null;
  contractFileName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetSummary {
  totalEstimatedAmount: number;
  totalContractedAmount: number;
  totalPaidAmount: number;
  remainingAmount: number;
}
