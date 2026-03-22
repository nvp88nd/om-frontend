import { api } from './core/api';
import type {
  Shop,
  CreateShopPayload,
  Wallet
} from '@/interfaces/shop.interface';

export const shopApi = {
  createShop: (data: CreateShopPayload) => api.post<Shop>('/shop', data),
  getShops: () => api.get<Shop[]>('/shop'),
  getMyShop: () => api.get<Shop>('/shop/my-shop'),
  getShopById: (id: string) => api.get<Shop>(`/shop/${id}`),
  getWallet: () => api.get<Wallet>('/shop/wallet'),
  updateMyShop: (data: Partial<CreateShopPayload>) => api.patch<Shop>('/shop/my-shop', data),
  updateShopStatus: (id: string, status: string, reason?: string) => api.patch<Shop>(`/shop/${id}/status`, { status, reason }),
};
