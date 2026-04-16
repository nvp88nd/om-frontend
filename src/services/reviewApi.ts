import { api } from './core/api';
import type {
  Review,
  CreateReviewPayload,
  UpdateReviewPayload,
  ReviewVoteStats,
  ReviewVoteResponse,
} from '@/interfaces/review.interface';

export const reviewApi = {
  createReview: (data: CreateReviewPayload) => api.post<Review>('/reviews', data),
  getReviewsByProduct: (productId: string) => api.get<Review[]>(`/reviews/product/${productId}`),
  getReviewById: (id: string) => api.get<Review>(`/reviews/${id}`),
  updateReview: (id: string, data: UpdateReviewPayload) => api.patch<Review>(`/reviews/${id}`, data),
  deleteReview: (id: string) => api.delete<void>(`/reviews/${id}`),
  voteReview: (id: string, value: number) => api.post<{ message?: string }>(`/reviews/${id}/vote`, { value }),
  getVoteStats: (id: string) => api.get<ReviewVoteStats>(`/reviews/${id}/votes`),
  getMyVote: (id: string) => api.get<ReviewVoteResponse>(`/reviews/${id}/my-vote`),
};
