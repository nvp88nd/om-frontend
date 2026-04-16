export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  comment?: string;
  is_edited?: boolean;
  user_name?: string;
  user_avatar?: string;
  user?: {
    id: string;
    full_name?: string;
    avatar_url?: string;
  };
  createdAt: string;
  updatedAt: string;
  created_at?: string;
}

export interface ReviewVoteStats {
  helpful: number;
  notHelpful: number;
}

export interface ReviewVoteResponse {
  value: number;
}

export interface CreateReviewPayload {
  product_id: string;
  rating: number;
  comment?: string;
}

export interface UpdateReviewPayload {
  rating?: number;
  comment?: string;
}
