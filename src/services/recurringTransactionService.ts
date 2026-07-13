import { httpClient } from "../api/httpClient";
import type {
  CreateRecurringTransactionDto,
  RecurringGenerationResultDto,
  RecurringTransactionDto,
  UpcomingRecurringTransactionDto,
  UpdateRecurringTransactionDto
} from "../types/recurringTransaction";

export const recurringTransactionService = {
  async getRecurringTransactions() {
    const { data } = await httpClient.get<RecurringTransactionDto[]>(
      "/RecurringTransactions"
    );
    return data;
  },

  async getRecurringTransaction(id: number) {
    const { data } = await httpClient.get<RecurringTransactionDto>(
      `/RecurringTransactions/${id}`
    );
    return data;
  },

  async createRecurringTransaction(payload: CreateRecurringTransactionDto) {
    const { data } = await httpClient.post<RecurringTransactionDto>(
      "/RecurringTransactions",
      payload
    );
    return data;
  },

  async updateRecurringTransaction(id: number, payload: UpdateRecurringTransactionDto) {
    const { data } = await httpClient.put<RecurringTransactionDto>(
      `/RecurringTransactions/${id}`,
      payload
    );
    return data;
  },

  async deleteRecurringTransaction(id: number) {
    await httpClient.delete(`/RecurringTransactions/${id}`);
  },

  async generateDue(throughDate?: string) {
    const { data } = await httpClient.post<RecurringGenerationResultDto>(
      "/RecurringTransactions/generate-due",
      undefined,
      { params: { throughDate } }
    );
    return data;
  },

  async getUpcoming(days = 30) {
    const { data } = await httpClient.get<UpcomingRecurringTransactionDto[]>(
      "/RecurringTransactions/upcoming",
      { params: { days } }
    );
    return data;
  }
};
