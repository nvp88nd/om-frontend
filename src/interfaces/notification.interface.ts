export enum NotificationType {
  SYSTEM = 'SYSTEM',
  ORDER = 'ORDER',
  PROMOTION = 'PROMOTION',
  SHOP = 'SHOP',
  CHAT = 'CHAT',
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  content: string;
  type: NotificationType;
  is_read: boolean;
  reference_id?: string;
  reference_type?: string;
  createdAt: string;
}

export interface NotificationFilter {
  page?: number;
  limit?: number;
}
