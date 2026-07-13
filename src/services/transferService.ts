import { httpClient } from "../api/httpClient";
import type { CreateTransferDto, TransferDto, UpdateTransferDto } from "../types/transfer";

export const transferService = {
  async getTransfers() {
    const { data } = await httpClient.get<TransferDto[]>("/Transfers");
    return data;
  },

  async getTransfer(id: number) {
    const { data } = await httpClient.get<TransferDto>(`/Transfers/${id}`);
    return data;
  },

  async createTransfer(payload: CreateTransferDto) {
    const { data } = await httpClient.post<TransferDto>("/Transfers", payload);
    return data;
  },

  async updateTransfer(id: number, payload: UpdateTransferDto) {
    const { data } = await httpClient.put<TransferDto>(`/Transfers/${id}`, payload);
    return data;
  },

  async deleteTransfer(id: number) {
    await httpClient.delete(`/Transfers/${id}`);
  }
};
