export type BudgetDto = {
  id: number;
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  year: number;
  month: number;
  amount: number;
};

export type CreateBudgetDto = {
  categoryId: number;
  year: number;
  month: number;
  amount: number;
};

export type UpdateBudgetDto = {
  amount: number;
};

export type BudgetSummaryDto = {
  budgetId: number;
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  budget: number;
  actual: number;
  remaining: number;
  percentageUsed: number;
  isOverBudget: boolean;
  transactionCount: number;
};

export type BudgetAlertDto = {
  budgetId: number;
  category: string;
  color: string;
  icon: string;
  budget: number;
  actual: number;
  remaining: number;
  percentageUsed: number;
  alertLevel: string;
  message: string;
};

export type BudgetVsActualDto = {
  budgetId: number;
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  budget: number;
  actual: number;
  variance: number;
  variancePercentage: number;
  percentageUsed: number;
  status: string;
  transactionCount: number;
};
