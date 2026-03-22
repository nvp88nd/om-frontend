export interface Admin {
  id: string;
  user_id: string;
  role: string;
  permissions: string[];
  createdAt: string;
}

export interface AdminLog {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string;
  description?: string;
  createdAt: string;
}

export interface CreateAdminLogPayload {
  action: string;
  target_type: string;
  target_id: string;
  description?: string;
}
