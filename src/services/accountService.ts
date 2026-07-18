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

  async updateAccount(
    id: number,
    payload: UpdateAccountDto
  ): Promise<AccountDto> {
    console.log("Updating account:", {
      id,
      payload: structuredClone(payload),
    });

    const updateResponse = await httpClient.put<AccountDto>(
      `/Accounts/${id}`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("PUT status:", updateResponse.status);
    console.log("PUT response:", updateResponse.data);

    const getResponse = await httpClient.get<AccountDto>(
      `/Accounts/${id}`,
      {
        params: {
          _t: Date.now(),
        },
      }
    );

    console.log("Latest account from server:", getResponse.data);

    return getResponse.data;
  },

  async deleteAccount(id: number) {
    await httpClient.delete(`/Accounts/${id}`);
  },

  async getSummary() {
    const { data } = await httpClient.get<AccountSummaryDto>("/Accounts/summary");
    return data;
  }
};
