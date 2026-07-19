import { httpClient } from "../api/httpClient";
import type {
  AccountDetailsDto,
  AccountDto,
  AccountSummaryDto,
  CreateAccountDto,
  UpdateAccountDto
} from "../types/account";

export const accountService = {
  async getAccounts() {
    const { data } = await httpClient.get<AccountDto[]>("/Accounts");
    return data;
  },

  async getAccount(id: number) {
    const { data } = await httpClient.get<AccountDetailsDto>(`/Accounts/${id}`);
    return data;
  },

  async createAccount(payload: CreateAccountDto) {
    const { data } = await httpClient.post<AccountDto>("/Accounts", payload);
    return data;
  },

  async updateAccount(id: number, payload: UpdateAccountDto) {
    const { data } = await httpClient.put<AccountDto>(`/Accounts/${id}`, payload);
    return data;
  },

  async deleteAccount(id: number) {
    await httpClient.delete(`/Accounts/${id}`);
  },

  async getSummary() {
    const { data } = await httpClient.get<AccountSummaryDto>("/Accounts/summary");
    return data;
  }
};
