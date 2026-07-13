import { httpClient } from "../api/httpClient";
import type {
  AddGoalContributionDto,
  CreateFinancialGoalDto,
  FinancialGoalDto,
  FinancialGoalsSummaryDto,
  GoalContributionDto,
  UpdateFinancialGoalDto
} from "../types/financialGoal";

export const financialGoalService = {
  async getGoals() {
    const { data } = await httpClient.get<FinancialGoalDto[]>("/FinancialGoals");
    return data;
  },

  async getGoal(id: number) {
    const { data } = await httpClient.get<FinancialGoalDto>(`/FinancialGoals/${id}`);
    return data;
  },

  async createGoal(payload: CreateFinancialGoalDto) {
    const { data } = await httpClient.post<FinancialGoalDto>(
      "/FinancialGoals",
      payload
    );
    return data;
  },

  async updateGoal(id: number, payload: UpdateFinancialGoalDto) {
    const { data } = await httpClient.put<FinancialGoalDto>(
      `/FinancialGoals/${id}`,
      payload
    );
    return data;
  },

  async deleteGoal(id: number) {
    await httpClient.delete(`/FinancialGoals/${id}`);
  },

  async addContribution(goalId: number, payload: AddGoalContributionDto) {
    const { data } = await httpClient.post<GoalContributionDto>(
      `/FinancialGoals/${goalId}/contributions`,
      payload
    );
    return data;
  },

  async deleteContribution(goalId: number, contributionId: number) {
    await httpClient.delete(
      `/FinancialGoals/${goalId}/contributions/${contributionId}`
    );
  },

  async getSummary() {
    const { data } = await httpClient.get<FinancialGoalsSummaryDto>(
      "/FinancialGoals/summary"
    );
    return data;
  }
};
