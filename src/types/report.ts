import type { TransactionType } from "./transaction";

export type MonthlyReportDto = {
  month: number;
  monthName: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  transactionCount: number;
};

export type TopCategoryDto = {
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  amount: number;
  percentage: number;
  transactionCount: number;
};

export type TrendReportDto = {
  month: number;
  monthName: string;
  income: number;
  expense: number;
  balance: number;
  transactionCount: number;
};

export type CashFlowReportDto = {
  month: number;
  monthName: string;
  openingBalance: number;
  income: number;
  expense: number;
  netCashFlow: number;
  closingBalance: number;
  transactionCount: number;
};

export type DailySpendingDto = {
  day: number;
  date: string;
  expense: number;
  transactionCount: number;
};

export type CalendarSpendingDto = {
  date: string;
  day: number;
  dayOfWeek?: string;
  totalExpense: number;
  transactionCount: number;
  hasSpending: boolean;
  largestExpense?: number;
  topCategory?: string | null;
  isToday?: boolean;
  transactions?: CalendarExpenseTransactionDto[];
};

export type CalendarExpenseTransactionDto = {
  id: number;
  date: string;
  amount: number;
  notes: string;
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  accountId: number | null;
  account: string | null;
  isRecurring: boolean;
};

export type ExpenseCalendarDto = {
  year: number;
  month: number;
  monthName: string;
  periodStart: string;
  periodEndExclusive: string;
  totalExpense: number;
  transactionCount: number;
  spendingDays: number;
  averagePerSpendingDay: number;
  averagePerCalendarDay: number;
  largestDailyExpense: number;
  previousYear: number;
  previousMonth: number;
  nextYear: number;
  nextMonth: number;
  days: CalendarSpendingDto[];
};

export type LargestTransactionDto = {
  id: number;
  date: string;
  type: TransactionType;
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  amount: number;
  notes: string;
};

export type CategoryMonthlyAmountDto = {
  month: number;
  monthName: string;
  amount: number;
  transactionCount: number;
};

export type CategoryComparisonDto = {
  categoryId: number;
  category: string;
  color: string;
  icon: string;
  totalExpense: number;
  averageMonthlyExpense: number;
  transactionCount: number;
  months: CategoryMonthlyAmountDto[];
};

export type FinancialStatisticsDto = {
  year: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  largestIncome: number;
  largestExpense: number;
  averageIncome: number;
  averageExpense: number;
  averageTransactionAmount: number;
  transactionCount: number;
  incomeTransactionCount: number;
  expenseTransactionCount: number;
  topExpenseCategory: string;
  topExpenseCategoryAmount: number;
};
