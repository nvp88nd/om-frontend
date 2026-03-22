import { api } from './core/api';
import type {
  Promotion,
  CreatePromotionPayload
} from '@/interfaces/promotion.interface';

export const promotionApi = {
  createPromotion: (data: CreatePromotionPayload) => api.post<Promotion>('/promotions', data),
  getPromotions: () => api.get<Promotion[]>('/promotions'),
  getActivePromotions: () => api.get<Promotion[]>('/promotions/active'),
  getPromotionById: (id: string) => api.get<Promotion>(`/promotions/${id}`),
  updatePromotion: (id: string, data: Partial<CreatePromotionPayload>) => api.patch<Promotion>(`/promotions/${id}`, data),
  deletePromotion: (id: string) => api.delete<void>(`/promotions/${id}`),
  getPromotionsByProduct: (productId: string) => api.get<Promotion[]>(`/promotions/product/${productId}`),
};
