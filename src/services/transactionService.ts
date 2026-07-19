import { httpClient } from "../api/httpClient";
import type {
  CreateTransactionDto,
  TransactionDto,
  UpdateTransactionDto
} from "../types/transaction";
import type { PagedResult } from "../types/api";

type TransactionQuery = {
  page?: number;
  pageSize?: number;
  sortBy?: "date" | "amount" | "category" | "account";
  sortDirection?: "asc" | "desc";
};

export const transactionService = {
  async getTransactions() {
    const { data } = await httpClient.get<TransactionDto[]>("/Transactions");
    return data;
  },

  async getPaged(query: TransactionQuery) {
    const { data } = await httpClient.get<PagedResult<TransactionDto>>(
      "/Transactions/paged",
      { params: query }
    );
    return data;
  },

  async getTransaction(id: number) {
    const { data } = await httpClient.get<TransactionDto>(`/Transactions/${id}`);
    return data;
  },

  async createTransaction(payload: CreateTransactionDto) {
    const { data } = await httpClient.post<TransactionDto>(
      "/Transactions",
      payload
    );
    return data;
  },

  async updateTransaction(id: number, payload: UpdateTransactionDto) {
    const { data } = await httpClient.put<TransactionDto>(
      `/Transactions/${id}`,
      payload
    );
    return data;
  },

  async deleteTransaction(id: number) {
    await httpClient.delete(`/Transactions/${id}`);
  }
};
