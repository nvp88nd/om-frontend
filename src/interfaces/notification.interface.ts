export enum NotificationType {
  ORDER = 1,
  PROMOTION = 2,
  SYSTEM = 3,
  CHAT = 4,
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  content: string;
  type: NotificationType | number;
  is_read: boolean | number;
  reference_id?: string;
  createdAt?: string;
  created_at?: string;
}

export interface NotificationFilter {
  page?: number;
  limit?: number;
}
