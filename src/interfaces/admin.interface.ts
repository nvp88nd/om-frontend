export interface Admin {
  id: string;
  user_id?: string;
  role?: string;
  permissions?: string[];
  createdAt?: string;
  created_at?: string;
}

export interface AdminLog {
  id: string;
  admin_id?: string;
  action: string;
  target_type: string;
  target_id?: string;
  description?: string;
  createdAt?: string;
  created_at?: string;
}

export interface CreateAdminLogPayload {
  action: string;
  target_type: string;
  target_id: string;
  description?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name?: string;
  phone?: string;
  status: number;
  lock_reason?: string | null;
  created_at?: string;
  role?: {
    id: number;
    code: string;
    name: string;
  };
  shops?: Array<{
    id: string;
    name: string;
    slug: string;
    status: number;
    created_at?: string;
  }>;
}

export interface AdminWithdrawal {
  id: string;
  shop_id: string;
  amount: number;
  status: number;
  processed_by?: string;
  created_at: string;
  shop?: {
    id: string;
    name: string;
    slug: string;
    status: number;
    owner?: {
      id: string;
      email?: string;
      full_name?: string;
    } | null;
  } | null;
  wallet_balance?: number;
}
