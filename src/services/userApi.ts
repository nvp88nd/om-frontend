import { api } from './core/api';
import type {
  UserProfile,
  UserAddress,
  UserWallet,
  UpdateProfilePayload,
  CreateAddressPayload
} from '@/interfaces/user.interface';

export const userApi = {
  // Profile
  updateProfile: (data: UpdateProfilePayload) => api.patch<UserProfile>('/user/profile', data),

  // Addresses
  getAddresses: () => api.get<UserAddress[]>('/user/addresses'),
  getAddress: (id: string) => api.get<UserAddress>(`/user/addresses/${id}`),
  createAddress: (data: CreateAddressPayload) => api.post<UserAddress>('/user/addresses', data),
  updateAddress: (id: string, data: Partial<CreateAddressPayload>) => api.patch<UserAddress>(`/user/addresses/${id}`, data),
  deleteAddress: (id: string) => api.delete<void>(`/user/addresses/${id}`),
  setAddressDefault: (id: string) => api.patch<UserAddress>(`/user/addresses/${id}/default`),

  // Wallet
  getWallet: (params?: { page?: number; limit?: number }) => api.get<UserWallet>('/user/wallet', params),
  topupWallet: (data: { amount: number; note?: string; reference_id?: string }) =>
    api.post<{ message: string; wallet: UserWallet }>('/user/wallet/topup', data),
  debitWallet: (data: { amount: number; note?: string; reference_id?: string }) =>
    api.post<{ message: string; wallet: UserWallet }>('/user/wallet/debit', data),
};
