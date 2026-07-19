import { httpClient } from "../api/httpClient";
import type { TransactionType } from "../types/transaction";
import type {
  CalendarSpendingDto,
  CashFlowReportDto,
  CategoryComparisonDto,
  DailySpendingDto,
  FinancialStatisticsDto,
  ExpenseCalendarDto,
  LargestTransactionDto,
  MonthlyReportDto,
  TopCategoryDto,
  TrendReportDto
} from "../types/report";

export const reportService = {
  async getMonthlyReport(year: number) {
    const { data } = await httpClient.get<MonthlyReportDto[]>("/Reports/monthly", {
      params: { year }
    });
    return data;
  },

  async getTopCategories(year: number, limit = 5) {
    const { data } = await httpClient.get<TopCategoryDto[]>(
      "/Reports/top-categories",
      { params: { year, limit } }
    );
    return data;
  },

  async getTrends(year: number) {
    const { data } = await httpClient.get<TrendReportDto[]>("/Reports/trends", {
      params: { year }
    });
    return data;
  },

  async getCashFlow(year: number) {
    const { data } = await httpClient.get<CashFlowReportDto[]>(
      "/Reports/cash-flow",
      { params: { year } }
    );
    return data;
  },

  async getDailySpending(year: number, month: number) {
    const { data } = await httpClient.get<DailySpendingDto[]>(
      "/Reports/daily-spending",
      { params: { year, month } }
    );
    return data;
  },

  async getCalendar(year: number, month: number) {
    const { data } = await httpClient.get<CalendarSpendingDto[]>(
      "/Reports/calendar",
      { params: { year, month } }
    );
    return data;
  },

  async getExpenseCalendar(year: number, month: number) {
    const { data } = await httpClient.get<ExpenseCalendarDto>(
      "/Reports/expense-calendar",
      { params: { year, month } }
    );
    return data;
  },

  async getLargestTransactions(limit = 10, type?: TransactionType) {
    const { data } = await httpClient.get<LargestTransactionDto[]>(
      "/Reports/largest-transactions",
      { params: { limit, type } }
    );
    return data;
  },

  async getCategoryComparison(year: number) {
    const { data } = await httpClient.get<CategoryComparisonDto[]>(
      "/Reports/category-comparison",
      { params: { year } }
    );
    return data;
  },

  async getStatistics(year: number) {
    const { data } = await httpClient.get<FinancialStatisticsDto>(
      "/Reports/statistics",
      { params: { year } }
    );
    return data;
  }
};
