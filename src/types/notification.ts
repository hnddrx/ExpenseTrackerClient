export type NotificationType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type NotificationPriority = 1 | 2 | 3 | 4;

export type NotificationDto = {
  id: number;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  occurredAt: string;
  referenceType: string | null;
  referenceId: number | null;
  actionUrl: string | null;
};

export type NotificationSummaryDto = {
  totalCount: number;
  unreadCount: number;
  highPriorityUnreadCount: number;
  criticalUnreadCount: number;
};

export type NotificationGenerationResultDto = {
  generatedCount: number;
  skippedCount: number;
  generatedNotifications: NotificationDto[];
};
