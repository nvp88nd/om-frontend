import { api } from './core/api';
import type {
  Order,
  CreateOrderPayload,
  OrderStatus,
  ShopOrder,
  CreateReturnRequestPayload,
  ReturnRequestSummary,
  ReviewReturnRequestPayload,
} from '@/interfaces/order.interface';

export const orderApi = {
  createOrder: (data: CreateOrderPayload) => api.post<Order>('/orders', data),
  calculateShipping: (data: { shops: Array<{ shop_id: string; item_count: number; subtotal: number }>; address_id: string }) =>
    api.post<{ by_shop: Record<string, { shop_id: string; base_fee: number; distance_fee: number; total_fee: number }>; total_fee: number }>('/orders/calculate-shipping', data),
  getMyOrders: () => api.get<Order[]>('/orders/my-orders'),
  getMyOrderById: (id: string) => api.get<Order>(`/orders/my-orders/${id}`),
  getShopOrders: () => api.get<ShopOrder[]>('/orders/shop-orders'),
  getOrderById: (id: string) => api.get<Order>(`/orders/${id}`),
  getMyReturnRequests: () => api.get<ReturnRequestSummary[]>('/orders/my-return-requests'),
  getMyReturnRequestsForOrder: (orderId: string) =>
    api.get<ReturnRequestSummary[]>(`/orders/my-orders/${orderId}/return-requests`),
  createReturnRequest: (data: CreateReturnRequestPayload) =>
    api.post<ReturnRequestSummary>('/orders/return-requests', data),
  getAllReturnRequests: () => api.get<ReturnRequestSummary[]>('/orders/return-requests'),
  reviewReturnRequest: (id: string, data: ReviewReturnRequestPayload) =>
    api.patch<ReturnRequestSummary>(`/orders/return-requests/${id}/decision`, data),
  updateOrderStatus: (id: string, status: OrderStatus | string) =>
    api.patch<Order>(`/orders/shop-orders/${id}/status`, { status }),
  cancelOrder: (id: string) => api.post<Order>(`/orders/${id}/cancel`),
};
