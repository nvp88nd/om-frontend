import { api } from './core/api';
import type {
  Complaint,
  Violation,
  CreateComplaintPayload,
  CreateViolationPayload,
  ComplaintStatus
} from '@/interfaces/complaint-violation.interface';

export const complaintViolationApi = {
  // Complaints
  createComplaint: (data: CreateComplaintPayload) => api.post<Complaint>('/complaint-violation/complaints', data),
  getComplaints: () => api.get<Complaint[]>('/complaint-violation/complaints'),
  updateComplaintStatus: (id: string, status: ComplaintStatus) => api.patch<Complaint>(`/complaint-violation/complaints/${id}/status`, { status }),

  // Violations
  createViolation: (data: CreateViolationPayload) => api.post<Violation>('/complaint-violation/violations', data),
  getViolations: () => api.get<Violation[]>('/complaint-violation/violations'),
  getMyViolations: () => api.get<Violation[]>('/complaint-violation/my-violations'),
};
