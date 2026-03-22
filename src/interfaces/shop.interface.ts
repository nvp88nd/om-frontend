export enum ShopStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BANNED = 'BANNED',
}

export interface Shop {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  address?: string;
  status: ShopStatus;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShopPayload {
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  address?: string;
}

export interface Wallet {
  id: string;
  shop_id: string;
  balance: number;
  currency: string;
}
