export enum AccountType {
  Cash = 1,
  BankAccount = 2,
  EWallet = 3,
  CreditCard = 4,
  Savings = 5,
  Investment = 6,
  Other = 7
}

export type AccountDto = {
  id: number;
  name: string;
  type: AccountType;
  openingBalance: number;
  currentBalance: number;
  currency: string;
  color: string;
  icon: string;
  includeInNetWorth: boolean;
  isActive: boolean;
  transactionCount: number;
};

export type AccountTransferActivityDto = {
  transferId: number;
  direction: string;
  otherAccountId: number;
  otherAccount: string;
  amount: number;
  transferDate: string;
  notes: string;
};

export type AccountDetailsDto = AccountDto & {
  recentTransfers: AccountTransferActivityDto[];
};

export type AccountSummaryDto = {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  activeAccountCount: number;
  accounts: AccountDto[];
};

export type CreateAccountDto = {
  name: string;
  type: AccountType;
  openingBalance: number;
  currency: string;
  color: string;
  icon: string;
  includeInNetWorth: boolean;
};

export type UpdateAccountDto = {
  name: string;
  openingBalance: number;
  type: AccountType;
  currency: string;
  color: string;
  icon: string;
  includeInNetWorth: boolean;
  isActive: boolean;
};
