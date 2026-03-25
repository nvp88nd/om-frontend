import type {
  AuthResponse,
  LoginPayload,
  RefreshTokenPayload,
  RegisterPayload
} from '@/interfaces/auth.interface';
import { api } from './core/api';

export const authApi = {
  register: (data: RegisterPayload) => api.post<AuthResponse>('/auth/register', data),
  login: (data: LoginPayload) => api.post<AuthResponse>('/auth/login', data),
  refresh: (data: RefreshTokenPayload) => api.post<AuthResponse>('/auth/refresh', data),
  getMe: () => api.get<AuthResponse['user']>('/auth/me'),
  logout: () => api.post<void>('/auth/logout'),
  verifyEmail: (token: string) => api.get<void>(`/auth/verify-email?token=${token}`),
};
