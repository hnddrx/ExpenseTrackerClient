import { httpClient } from "../api/httpClient";
import type {
  BudgetAlertDto,
  BudgetDto,
  BudgetForecastDto,
  BudgetSummaryDto,
  BudgetVsActualDto,
  CreateBudgetDto,
  UpdateBudgetDto
} from "../types/budget";

export const budgetService = {
  async getBudgets() {
    const { data } = await httpClient.get<BudgetDto[]>("/Budgets");
    return data;
  },

  async getBudget(id: number) {
    const { data } = await httpClient.get<BudgetDto>(`/Budgets/${id}`);
    return data;
  },

  async createBudget(payload: CreateBudgetDto) {
    const { data } = await httpClient.post<BudgetDto>("/Budgets", payload);
    return data;
  },

  async updateBudget(id: number, payload: UpdateBudgetDto) {
    const { data } = await httpClient.put<BudgetDto>(`/Budgets/${id}`, payload);
    return data;
  },

  async deleteBudget(id: number) {
    await httpClient.delete(`/Budgets/${id}`);
  },

  async getSummary(year: number, month: number) {
    const { data } = await httpClient.get<BudgetSummaryDto[]>("/Budgets/summary", {
      params: { year, month }
    });
    return data;
  },

  async getAlerts(year: number, month: number) {
    const { data } = await httpClient.get<BudgetAlertDto[]>("/Budgets/alerts", {
      params: { year, month }
    });
    return data;
  },

  async getBudgetVsActual(year: number, month: number) {
    const { data } = await httpClient.get<BudgetVsActualDto[]>(
      "/Budgets/budget-vs-actual",
      { params: { year, month } }
    );
    return data;
  },

  async getForecast(months = 3, historyMonths = 3, safetyBufferPercent = 10) {
    const { data } = await httpClient.get<BudgetForecastDto>("/Budgets/forecast", {
      params: { months, historyMonths, safetyBufferPercent }
    });
    return data;
  }
};
