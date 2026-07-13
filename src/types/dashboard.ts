export type DashboardSummaryDto = {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
};

export type CategoryBreakdownDto = {
  category: string;
  amount: number;
};
