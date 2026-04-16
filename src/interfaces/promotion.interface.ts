import type { PaginatedResult } from './api.interface';

export enum PromotionType {
  PRODUCT = 1,
  SHOP = 2,
  SYSTEM = 3,
}

export enum PromotionDiscountType {
  PERCENTAGE = 1,
  FIXED_AMOUNT = 2,
}

export type PromotionTimeStatus = 'active' | 'upcoming' | 'expired' | 'inactive';

export interface Promotion {
  id: string;
  name: string;
  code?: string | null;
  type: PromotionType | number;
  discount_type: PromotionDiscountType | number;
  discount_value: number;
  start_at: string;
  end_at: string;
  min_order_value?: number | null;
  max_discount_value?: number | null;
  usage_limit?: number | null;
  per_user_limit?: number | null;
  used_count?: number;
  is_active?: number | boolean;
  shop_id?: string | null;
  product_ids?: string[];
  created_at?: string;
  saved_at?: string; // For user wallet
  user_used_count?: number; // For user wallet
}

export interface PromotionFilter {
  page?: number;
  limit?: number;
  search?: string;
  type?: PromotionType | number;
  shop_id?: string;
  is_active?: boolean;
  status?: PromotionTimeStatus;
}

export interface CreatePromotionPayload {
  name: string;
  code?: string;
  type: PromotionType | number;
  discount_type: PromotionDiscountType | number;
  discount_value: number;
  start_at: string;
  end_at: string;
  min_order_value?: number;
  max_discount_value?: number;
  usage_limit?: number;
  per_user_limit?: number;
  is_active?: boolean;
  shop_id?: string;
  product_ids?: string[];
}

export type PromotionPaginatedResult = PaginatedResult<Promotion>;
