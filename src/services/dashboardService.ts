import { httpClient } from "../api/httpClient";
import type { CategoryBreakdownDto, DashboardSummaryDto } from "../types/dashboard";

export const dashboardService = {
  async getSummary() {
    const { data } = await httpClient.get<DashboardSummaryDto>(
      "/Dashboard/summary"
    );
    return data;
  },

  async getCategoryBreakdown() {
    const { data } = await httpClient.get<CategoryBreakdownDto[]>(
      "/Dashboard/category-breakdown"
    );
    return data;
  }
};
