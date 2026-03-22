import { api } from './core/api';
import type {
  Role,
  Permission,
  CreateRolePayload,
  CreatePermissionPayload,
  AssignPermissionPayload
} from '@/interfaces/permission.interface';

export const permissionApi = {
  // Roles
  createRole: (data: CreateRolePayload) => api.post<Role>('/permissions/roles', data),
  getRoles: () => api.get<Role[]>('/permissions/roles'),
  getRoleById: (id: number) => api.get<Role>(`/permissions/roles/${id}`),
  updateRole: (id: number, data: Partial<CreateRolePayload>) => api.patch<Role>(`/permissions/roles/${id}`, data),
  deleteRole: (id: number) => api.delete<void>(`/permissions/roles/${id}`),

  // Permissions
  createPermission: (data: CreatePermissionPayload) => api.post<Permission>('/permissions', data),
  getPermissions: () => api.get<Permission[]>('/permissions'),
  getPermissionById: (id: number) => api.get<Permission>(`/permissions/${id}`),
  updatePermission: (id: number, data: Partial<CreatePermissionPayload>) => api.patch<Permission>(`/permissions/${id}`, data),
  deletePermission: (id: number) => api.delete<void>(`/permissions/${id}`),

  // Assignments
  assignPermission: (data: AssignPermissionPayload) => api.post<void>('/permissions/assignments', data),
  revokePermission: (roleId: number, permissionId: number) => api.delete<void>(`/permissions/assignments/${roleId}/${permissionId}`),
};
