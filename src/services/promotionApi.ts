import type {
  CreatePromotionPayload,
  Promotion,
  PromotionFilter,
  PromotionPaginatedResult,
} from '@/interfaces/promotion.interface';
import { api } from './core/api';

export const promotionApi = {
  // Public
  getPromotions: (params?: PromotionFilter) => api.get<Promotion[]>('/promotions', params),
  getActivePromotions: (params?: PromotionFilter) => api.get<Promotion[]>('/promotions/active', params),
  getPromotionsForProduct: (productId: string) => api.get<Promotion[]>(`/promotions/product/${productId}`),
  findOne: (id: string) => api.get<Promotion>(`/promotions/${id}`),
  getPromotionById: (id: string) => api.get<Promotion>(`/promotions/${id}`),

  // User
  collect: (id: string) => api.post<{ message: string }>(`/promotions/collect/${id}`),
  getMyVouchers: () => api.get<Promotion[]>('/promotions/my/vouchers'),
  getMyShopVouchers: (shopId: string) => api.get<Promotion[]>(`/promotions/my/shop/${shopId}`),
  getMySystemVouchers: () => api.get<Promotion[]>('/promotions/my/system'),
  validateVoucher: (code: string, params: { subtotal: number; shop_id?: string; product_ids?: string }) =>
    api.get<{ promotion: Promotion; discount_amount: number }>(`/promotions/validate/${code}`, params),

  // Admin management
  createPromotion: (data: CreatePromotionPayload) => api.post<Promotion>('/promotions', data),
  updatePromotion: (id: string, data: Partial<CreatePromotionPayload>) =>
    api.patch<Promotion>(`/promotions/${id}`, data),
  deletePromotion: (id: string) => api.delete<void>(`/promotions/${id}`),
  getAdminPromotions: (params?: PromotionFilter) =>
    api.get<PromotionPaginatedResult>('/promotions/admin/list', params),

  // Seller management
  getMyShopPromotions: (params?: PromotionFilter) =>
    api.get<PromotionPaginatedResult>('/promotions/my-shop', params),
  createMyShopPromotion: (data: CreatePromotionPayload) =>
    api.post<Promotion>('/promotions/my-shop', data),
  updateMyShopPromotion: (id: string, data: Partial<CreatePromotionPayload>) =>
    api.patch<Promotion>(`/promotions/my-shop/${id}`, data),
  deleteMyShopPromotion: (id: string) => api.delete<void>(`/promotions/my-shop/${id}`),
};
