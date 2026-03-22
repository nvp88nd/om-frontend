import { api } from './core/api';
import type {
  Review,
  CreateReviewPayload,
  UpdateReviewPayload
} from '@/interfaces/review.interface';

export const reviewApi = {
  createReview: (data: CreateReviewPayload) => api.post<Review>('/reviews', data),
  getReviewsByProduct: (productId: string) => api.get<Review[]>(`/reviews/product/${productId}`),
  getReviewById: (id: string) => api.get<Review>(`/reviews/${id}`),
  updateReview: (id: string, data: UpdateReviewPayload) => api.patch<Review>(`/reviews/${id}`, data),
  deleteReview: (id: string) => api.delete<void>(`/reviews/${id}`),
};
