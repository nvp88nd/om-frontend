import { api } from './core/api';
import type {
  Cart,
  AddToCartPayload,
  UpdateCartItemPayload
} from '@/interfaces/cart.interface';

export const cartApi = {
  getCart: () => api.get<Cart>('/cart'),
  addItem: (data: AddToCartPayload) => api.post<Cart>('/cart/items', data),
  updateItem: (data: UpdateCartItemPayload) => api.patch<Cart>('/cart/items', data),
  removeItem: (variantId: string) => api.delete<Cart>(`/cart/items/${variantId}`),
  clearCart: () => api.delete<void>('/cart'),
};
