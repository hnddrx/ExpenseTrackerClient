export enum FinancialGoalStatus {
  Active = 1,
  Completed = 2,
  Paused = 3,
  Cancelled = 4
}

export type GoalContributionDto = {
  id: number;
  amount: number;
  contributionDate: string;
  notes: string;
  accountId: number | null;
  account: string;
};

export type FinancialGoalDto = {
  id: number;
  name: string;
  targetAmount: number;
  startingAmount: number;
  savedAmount: number;
  remainingAmount: number;
  percentageCompleted: number;
  startDate: string;
  targetDate: string | null;
  daysRemaining: number;
  status: FinancialGoalStatus;
  isCompleted: boolean;
  isOverdue: boolean;
  color: string;
  icon: string;
  notes: string;
  accountId: number | null;
  account: string;
  contributions: GoalContributionDto[];
};

export type FinancialGoalsSummaryDto = {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  pausedGoals: number;
  cancelledGoals: number;
  overdueGoals: number;
  totalTargetAmount: number;
  totalSavedAmount: number;
  totalRemainingAmount: number;
  overallPercentageCompleted: number;
};

export type CreateFinancialGoalDto = {
  name: string;
  targetAmount: number;
  startingAmount: number;
  startDate: string;
  targetDate: string | null;
  accountId: number | null;
  color: string;
  icon: string;
  notes: string;
};

export type UpdateFinancialGoalDto = {
  name: string;
  targetAmount: number;
  startingAmount: number;
  targetDate: string | null;
  accountId: number | null;
  status: FinancialGoalStatus;
  color: string;
  icon: string;
  notes: string;
};

export type AddGoalContributionDto = {
  amount: number;
  contributionDate: string;
  accountId: number | null;
  notes: string;
};
