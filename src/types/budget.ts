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

export type BudgetForecastCategoryDto = {
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  budgetId: number | null;
  hasBudget: boolean;
  budgetSource: string;
  plannedBudget: number;
  historicalAverageExpense: number;
  recurringCommittedExpense: number;
  forecastExpense: number;
  recommendedBudget: number;
  projectedRemaining: number;
  utilizationPercent: number | null;
  riskLevel: string;
};

export type BudgetForecastMonthDto = {
  year: number;
  month: number;
  monthName: string;
  forecastIncome: number;
  forecastExpense: number;
  plannedBudget: number;
  recommendedBudget: number;
  projectedBudgetRemaining: number;
  projectedNetCashFlow: number;
  budgetUtilizationPercent: number | null;
  riskLevel: string;
  categories: BudgetForecastCategoryDto[];
};

export type BudgetForecastDto = {
  generatedAtUtc: string;
  forecastStart: string;
  forecastMonths: number;
  historyStart: string;
  historyEndExclusive: string;
  historyMonths: number;
  historicalMonthsWithData: number;
  safetyBufferPercent: number;
  methodology: string;
  warnings: string[];
  months: BudgetForecastMonthDto[];
};
