export type TransferDto = {
  id: number;
  fromAccountId: number;
  fromAccount: string;
  toAccountId: number;
  toAccount: string;
  amount: number;
  transferDate: string;
  notes: string;
};

export type CreateTransferDto = {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
  transferDate: string;
  notes: string;
};

export type UpdateTransferDto = CreateTransferDto;
