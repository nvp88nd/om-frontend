export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  REFUNDED = 'REFUNDED',
}

export enum PaymentMethod {
  COD = 'COD',
  VNPAY = 'VNPAY',
  MOMO = 'MOMO',
  STRIPE = 'STRIPE',
  WALLET = 'WALLET',
}

export enum ReturnRequestStatus {
  PENDING = 0,
  APPROVED = 1,
  REJECTED = 2,
  REFUNDED = 3,
}

export interface OrderItem {
  id: string;
  variant_id: string;
  product_id?: string;
  is_reviewed?: boolean;
  quantity: number;
  price: number;
  product_name: string;
  product_image?: string;
  variant_name?: string;
}

export interface ReturnRefund {
  id: string;
  amount: number;
  refunded_at?: string | null;
}

export interface ReturnRequestOrderItem {
  id: string;
  quantity: number;
  price: number;
  subtotal: number;
  product_name: string;
  product_image?: string;
  variant_name?: string;
}

export interface ReturnRequestSummary {
  id: string;
  user_id: string;
  order_item_id: string;
  reason: string;
  status: ReturnRequestStatus | number;
  created_at: string;
  refund: ReturnRefund | null;
  order_item: ReturnRequestOrderItem;
  order: {
    id: string;
    status: OrderStatus | number | null;
    createdAt: string | null;
  };
}

export interface CreateReturnRequestPayload {
  order_item_id: string;
  reason: string;
}

export interface ReviewReturnRequestPayload {
  decision: 'APPROVED' | 'REJECTED';
  note?: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total_amount: number;
  discount_amount?: number;
  shipping_fee?: number;
  promotion_id?: string;
  payment_method: PaymentMethod;
  shipping_address_id: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  items: {
    variant_id: string;
    quantity: number;
  }[];
  payment_method: PaymentMethod;
  shipping_address_id: string;
  promotion_codes?: string[];
}

export interface ShopOrderItem {
  id: string;
  quantity: number;
  price: number;
  subtotal: number;
  variant?: {
    id: string;
    sku?: string;
    product?: {
      id: string;
      name: string;
    };
  };
}

export interface ShopOrder {
  id: string;
  subtotal: number;
  discount_amount?: number;
  promotion_id?: string;
  status: number | string;
  order: {
    id: string;
    payment_method: string;
    created_at: string;
    user?: {
      id: string;
      full_name?: string;
      email?: string;
    };
  };
  items: ShopOrderItem[];
}
