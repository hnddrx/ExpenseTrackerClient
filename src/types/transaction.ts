export enum TransactionType {
  Income = 1,
  Expense = 2
}

export type TransactionDto = {
  id: number;
  type: TransactionType;
  category: string;
  accountId: number | null;
  account: string;
  amount: number;
  notes: string;
  date: string;
};

export type CreateTransactionDto = {
  type: TransactionType;
  categoryId: number;
  accountId: number;
  amount: number;
  notes: string;
  date: string;
};

export type UpdateTransactionDto = CreateTransactionDto;
