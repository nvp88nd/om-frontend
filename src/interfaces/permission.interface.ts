export interface Role {
  id: number;
  name: string;
  description?: string;
  permissions?: Permission[];
}

export interface Permission {
  id: number;
  name: string;
  description?: string;
  action: string;
  subject: string;
}

export interface CreateRolePayload {
  name: string;
  description?: string;
}

export interface CreatePermissionPayload {
  name: string;
  description?: string;
  action: string;
  subject: string;
}

export interface AssignPermissionPayload {
  roleId: number;
  permissionId: number;
}
