import { api } from './core/api';
import type {
  AdminLog,
  AdminUser,
  AdminWithdrawal,
  CreateAdminLogPayload,
} from '@/interfaces/admin.interface';
import type { PaginatedResult } from '@/interfaces/api.interface';

export const adminApi = {
  // Logs
  createLog: (data: CreateAdminLogPayload) => api.post<AdminLog>('/admin/logs', data),
  getLogs: () => api.get<AdminLog[]>('/admin/logs'),
  getLogsByAdmin: (adminId: string) => api.get<AdminLog[]>(`/admin/logs/${adminId}`),

  // Users
  getUsers: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: number;
    role?: string;
  }) => api.get<PaginatedResult<AdminUser>>('/admin/users', params),
  updateUserStatus: (id: string, status: number, lock_reason?: string) =>
    api.patch<AdminUser>(`/admin/users/${id}/status`, { status, lock_reason }),

  // Finance
  getWithdrawals: (params?: { page?: number; limit?: number; status?: number }) =>
    api.get<PaginatedResult<AdminWithdrawal>>('/admin/finance/withdrawals', params),
  processWithdrawal: (id: string, status: number) =>
    api.patch<{ message: string; withdrawal: AdminWithdrawal }>(`/admin/finance/withdrawals/${id}/process`, { status }),
};
