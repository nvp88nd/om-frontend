export enum ShopStatus {
  PENDING = 0,
  ACTIVE = 1,
  REJECTED = 2,
  LOCKED = 3,
}

export interface Shop {
  id: string;
  owner_id?: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  address?: string;
  tax_code?: string;
  extra_note?: string;
  status: ShopStatus | number;
  owner?: {
    id: string;
    email?: string;
    full_name?: string;
    phone?: string;
    status?: number;
    created_at?: string;
  };
  wallet?: Wallet;
  createdAt?: string;
  updatedAt?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateShopPayload {
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  address?: string;
  tax_code?: string;
  extra_note?: string;
}

export interface Wallet {
  id: string;
  shop_id: string;
  balance: number;
  currency?: string;
}

export interface Withdrawal {
  id: string;
  shop_id: string;
  amount: number;
  status: number;
  processed_by?: string;
  created_at: string;
}
