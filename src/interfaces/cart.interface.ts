export interface CartItem {
  id: string;
  variant_id: string;
  quantity: number;
  product_name: string;
  product_image?: string;
  variant_name?: string;
  price: number;
  stock: number;
}

export interface Cart {
  items: CartItem[];
  total_items: number;
  total_amount: number;
}

export interface AddToCartPayload {
  variant_id: string;
  quantity: number;
}

export interface UpdateCartItemPayload {
  variant_id: string;
  quantity: number;
}
