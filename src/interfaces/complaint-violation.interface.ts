export enum ComplaintStatus {
  PENDING = 0,
  PROCESSED = 1,
  REJECTED = 2,
}

export interface Complaint {
  id: string;
  user_id: string;
  target_type: string;
  target_id: string;
  reason: string;
  status: ComplaintStatus | number;
  created_at: string;
}

export interface Violation {
  id: string;
  user_id: string;
  type: string;
  description: string;
  penalty: string;
  created_at: string;
}

export interface CreateComplaintPayload {
  target_type: string;
  target_id: string;
  reason: string;
}

export interface CreateViolationPayload {
  user_id: string;
  type: string;
  description: string;
  penalty: string;
}
