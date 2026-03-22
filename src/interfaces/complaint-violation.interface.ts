export enum ComplaintStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  RESOLVED = 'RESOLVED',
  REJECTED = 'REJECTED',
}

export interface Complaint {
  id: string;
  user_id: string;
  order_id?: string;
  product_id?: string;
  shop_id?: string;
  reason: string;
  description?: string;
  status: ComplaintStatus;
  evidence_urls: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Violation {
  id: string;
  user_id?: string;
  shop_id?: string;
  product_id?: string;
  violation_type: string;
  reason: string;
  penalty_points: number;
  is_active: boolean;
  createdAt: string;
}

export interface CreateComplaintPayload {
  order_id?: string;
  product_id?: string;
  shop_id?: string;
  reason: string;
  description?: string;
  evidence_urls?: string[];
}

export interface CreateViolationPayload {
  user_id?: string;
  shop_id?: string;
  product_id?: string;
  violation_type: string;
  reason: string;
  penalty_points: number;
}
