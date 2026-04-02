export enum PromotionType {
  PRODUCT = 1,
  SHOP = 2,
  SYSTEM = 3,
}

export interface Promotion {
  id: string;
  name: string;
  type: PromotionType | number;
  discount_value: number;
  start_at: string;
  end_at: string;
}

export interface CreatePromotionPayload {
  name: string;
  type: PromotionType | number;
  discount_value: number;
  start_at: string;
  end_at: string;
  product_ids?: string[];
}
