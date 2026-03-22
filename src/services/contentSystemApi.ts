import { api } from './core/api';
import type {
  Banner,
  CreateBannerPayload,
  BannedKeyword
} from '@/interfaces/content-system.interface';

export const contentSystemApi = {
  // Banners
  createBanner: (data: CreateBannerPayload) => api.post<Banner>('/content-system/banners', data),
  getBanners: () => api.get<Banner[]>('/content-system/banners'),
  getActiveBanners: (position: string) => api.get<Banner[]>('/content-system/banners/active', { position }),
  updateBanner: (id: string, data: Partial<CreateBannerPayload>) => api.patch<Banner>(`/content-system/banners/${id}`, data),
  deleteBanner: (id: string) => api.delete<void>(`/content-system/banners/${id}`),

  // Banned Keywords
  createKeyword: (data: { keyword: string }) => api.post<BannedKeyword>('/content-system/keywords', data),
  getKeywords: () => api.get<BannedKeyword[]>('/content-system/keywords'),
  deleteKeyword: (keyword: string) => api.delete<void>(`/content-system/keywords/${keyword}`),
};
