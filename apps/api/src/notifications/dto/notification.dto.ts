import { NotificationType } from '@prisma/client';

export interface QueryNotificationsDto {
  page?: number;
  limit?: number;
  isRead?: boolean;
}

export interface CreateNotificationInput {
  schoolId: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  referenceType?: string;
  referenceId?: string;
}

export interface BroadcastNotificationInput {
  schoolId: string;
  userIds: string[];
  type: NotificationType;
  title: string;
  message: string;
  referenceType?: string;
  referenceId?: string;
}
