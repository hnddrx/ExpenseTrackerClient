import { httpClient } from "../api/httpClient";
import type {
  CreateTransactionDto,
  TransactionDto,
  UpdateTransactionDto
} from "../types/transaction";

export const transactionService = {
  async getTransactions() {
    const { data } = await httpClient.get<TransactionDto[]>("/Transactions");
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
