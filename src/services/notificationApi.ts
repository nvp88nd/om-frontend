import { api } from './core/api';
import type {
  Notification,
  NotificationFilter,
  NotificationType
} from '@/interfaces/notification.interface';
import type { PaginatedResult } from '@/interfaces/api.interface';

export const notificationApi = {
  getNotifications: (filter?: NotificationFilter) =>
    api.get<PaginatedResult<Notification>>('/notifications', filter),
  getUnreadCount: () => api.get<{ count: number }>('/notifications/unread-count'),
  markAsRead: (id: string) => api.patch<void>(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch<void>('/notifications/read-all'),
  deleteNotification: (id: string) => api.delete<void>(`/notifications/${id}`),
  broadcast: (data: { title: string; content: string; type: NotificationType }) => api.post<void>('/notifications/broadcast', data),
};
