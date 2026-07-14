import { TransactionType } from "../types/transaction";
import { AccountType } from "../types/account";
import { FinancialGoalStatus } from "../types/financialGoal";

export const chartColors = [
  "#2F6B5F",
  "#C98248",
  "#6B7FA3",
  "#B85C5C",
  "#7A6FA6",
  "#4F8C8A",
  "#B06F8A",
  "#758078"
];

export const transactionTypeOptions = [
  { label: "Income", value: TransactionType.Income },
  { label: "Expense", value: TransactionType.Expense }
];

export const accountTypeOptions = [
  { label: "Cash", value: AccountType.Cash },
  { label: "Bank Account", value: AccountType.BankAccount },
  { label: "E-Wallet", value: AccountType.EWallet },
  { label: "Credit Card", value: AccountType.CreditCard },
  { label: "Savings", value: AccountType.Savings },
  { label: "Investment", value: AccountType.Investment },
  { label: "Other", value: AccountType.Other }
];

export const financialGoalStatusOptions = [
  { label: "Active", value: FinancialGoalStatus.Active },
  { label: "Completed", value: FinancialGoalStatus.Completed },
  { label: "Paused", value: FinancialGoalStatus.Paused },
  { label: "Cancelled", value: FinancialGoalStatus.Cancelled }
];

export const monthOptions = [
  { label: "January", value: 1 },
  { label: "February", value: 2 },
  { label: "March", value: 3 },
  { label: "April", value: 4 },
  { label: "May", value: 5 },
  { label: "June", value: 6 },
  { label: "July", value: 7 },
  { label: "August", value: 8 },
  { label: "September", value: 9 },
  { label: "October", value: 10 },
  { label: "November", value: 11 },
  { label: "December", value: 12 }
];

export const categoryIconOptions = [
  "category",
  "shopping",
  "home",
  "food",
  "transport",
  "health",
  "travel",
  "salary",
  "subscriptions",
  "savings"
];

export const accountIconOptions = [
  "account_balance_wallet",
  "payments",
  "account_balance",
  "credit_card",
  "savings",
  "trending_up",
  "phone_android",
  "wallet"
];

export const goalIconOptions = [
  "flag",
  "savings",
  "home",
  "school",
  "flight",
  "directions_car",
  "celebration",
  "trending_up"
];

export const rowsPerPageOptions = [5, 10, 25];

export const currentYear = new Date().getFullYear();
