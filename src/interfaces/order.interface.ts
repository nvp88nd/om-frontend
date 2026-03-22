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
}

export interface OrderItem {
  id: string;
  variant_id: string;
  quantity: number;
  price: number;
  product_name: string;
  product_image?: string;
  variant_name?: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  total_amount: number;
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
}
