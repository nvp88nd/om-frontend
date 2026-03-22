import { api } from './core/api';
import type {
  AdminLog,
  CreateAdminLogPayload
} from '@/interfaces/admin.interface';

export const adminApi = {
  // Logs
  createLog: (data: CreateAdminLogPayload) => api.post<AdminLog>('/admin/logs', data),
  getLogs: () => api.get<AdminLog[]>('/admin/logs'),
  getLogsByAdmin: (adminId: string) => api.get<AdminLog[]>(`/admin/logs/${adminId}`),
};
