import { api } from './core/api';
import type {
  Shop,
  CreateShopPayload,
  Wallet,
  Withdrawal,
} from '@/interfaces/shop.interface';

export const shopApi = {
  createShop: (data: CreateShopPayload) => api.post<Shop>('/shop', data),
  getShops: () => api.get<Shop[]>('/shop'),
  getMyShop: () => api.get<Shop>('/shop/my-shop'),
  getShopById: (id: string) => api.get<Shop>(`/shop/${id}`),
  getShopMetrics: (id: string) => api.get<{ id: string; name: string; response_rate: number; followers_count: number; product_quality_score: number; created_at: string }>(`/shop/${id}/metrics`),
  getWallet: () => api.get<Wallet>('/shop/wallet'),
  getWithdrawals: () => api.get<Withdrawal[]>('/shop/wallet/withdrawals'),
  createWithdrawal: (data: { amount: number }) =>
    api.post<{ message: string; withdrawal: Withdrawal; wallet: Wallet }>('/shop/wallet/withdrawals', data),
  updateMyShop: (data: Partial<CreateShopPayload>) => api.patch<Shop>('/shop/my-shop', data),
  updateShopStatus: (id: string, status: number, reason?: string) =>
    api.patch<Shop>(`/shop/${id}/status`, { status, reason }),
};
