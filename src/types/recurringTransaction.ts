import type { TransactionType } from "./transaction";

export type RecurringTransactionDto = {
  id: number;
  type: TransactionType;
  categoryId: number;
  category: string;
  accountId: number | null;
  account: string;
  color: string;
  icon: string;
  amount: number;
  notes: string;
  dayOfMonth: number;
  startDate: string;
  endDate: string | null;
  nextRunDate: string;
  lastRunDate: string | null;
  isActive: boolean;
};

export type CreateRecurringTransactionDto = {
  type: TransactionType;
  accountId: number;
  categoryId: number;
  amount: number;
  notes: string;
  dayOfMonth: number;
  startDate: string;
  endDate: string | null;
};

export type UpdateRecurringTransactionDto = {
  type: TransactionType;
  accountId: number;
  categoryId: number;
  amount: number;
  notes: string;
  dayOfMonth: number;
  endDate: string | null;
  isActive: boolean;
};

export type GeneratedRecurringTransactionDto = {
  recurringTransactionId: number;
  transactionId: number;
  category: string;
  amount: number;
  occurrenceDate: string;
  nextRunDate: string;
};

export type RecurringGenerationResultDto = {
  processedThrough: string;
  generatedCount: number;
  generated: GeneratedRecurringTransactionDto[];
};

export type UpcomingRecurringTransactionDto = {
  id: number;
  type: TransactionType;
  categoryId: number;
  category: string;
  accountId: number;
  account: string;
  color: string;
  icon: string;
  amount: number;
  notes: string;
  nextRunDate: string;
  daysUntilDue: number;
  isDueToday: boolean;
  isOverdue: boolean;
};
