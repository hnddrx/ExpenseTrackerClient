export type BudgetAllocationStatus = "safe" | "warning" | "over_budget";

type AccountBalance = {
  currentBalance: number;
};

export function getTotalAccountAmount(accounts: readonly AccountBalance[] | undefined) {
  return (accounts ?? []).reduce((total, account) => total + account.currentBalance, 0);
}

export function getBudgetAllocationStatus(
  budgetAmount: number,
  totalAccountAmount: number
): BudgetAllocationStatus {
  if (budgetAmount <= 0) {
    return "safe";
  }

  if (budgetAmount > totalAccountAmount) {
    return "over_budget";
  }

  if (budgetAmount >= totalAccountAmount * 0.8) {
    return "warning";
  }

  return "safe";
}

export function getBudgetAllocationStatusLabel(status: BudgetAllocationStatus) {
  if (status === "over_budget") {
    return "Over Budget";
  }

  if (status === "warning") {
    return "Warning";
  }

  return "Safe";
}
