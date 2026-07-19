import { httpClient } from "../api/httpClient";
import type {
  NotificationDto,
  NotificationGenerationResultDto,
  NotificationSummaryDto
} from "../types/notification";

export const notificationService = {
  async getAll(unreadOnly = false) {
    const { data } = await httpClient.get<NotificationDto[]>("/Notifications", {
      params: { unreadOnly }
    });
    return data;
  },

  async getSummary() {
    const { data } = await httpClient.get<NotificationSummaryDto>(
      "/Notifications/summary"
    );
    return data;
  },

  async markAsRead(id: number) {
    await httpClient.patch(`/Notifications/${id}/read`);
  },

  async markAllAsRead() {
    const { data } = await httpClient.patch<{ updatedCount: number }>(
      "/Notifications/read-all"
    );
    return data;
  },

  async delete(id: number) {
    await httpClient.delete(`/Notifications/${id}`);
  },

  async deleteRead() {
    const { data } = await httpClient.delete<{ deletedCount: number }>(
      "/Notifications/read"
    );
    return data;
  },

  async generate() {
    const { data } = await httpClient.post<NotificationGenerationResultDto>(
      "/Notifications/generate"
    );
    return data;
  }
};
