import { api } from './core/api';
import type {
  Order,
  CreateOrderPayload,
  OrderStatus,
  ShopOrder
} from '@/interfaces/order.interface';

export const orderApi = {
  createOrder: (data: CreateOrderPayload) => api.post<Order>('/orders', data),
  getMyOrders: () => api.get<Order[]>('/orders/my-orders'),
  getShopOrders: () => api.get<ShopOrder[]>('/orders/shop-orders'),
  getOrderById: (id: string) => api.get<Order>(`/orders/${id}`),
  updateOrderStatus: (id: string, status: OrderStatus | string) =>
    api.patch<Order>(`/orders/shop-orders/${id}/status`, { status }),
  cancelOrder: (id: string) => api.post<Order>(`/orders/${id}/cancel`),
};
