export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  avatar_url?: string;
  date_of_birth?: string;
  gender?: string;
}

export interface UserAddress {
  id: string;
  user_id: string;
  receiver_name: string;
  phone_number: string;
  province: string;
  district: string;
  ward: string;
  detail_address: string;
  is_default: number;
}

export interface UpdateProfilePayload {
  full_name?: string;
  phone_number?: string;
  avatar_url?: string;
  date_of_birth?: string;
  gender?: string;
}

export interface CreateAddressPayload {
  receiver_name: string;
  phone_number: string;
  province: string;
  district: string;
  ward: string;
  detail_address: string;
  is_default?: number;
}

export interface UserWalletTransaction {
  id: string;
  type: 'IN' | 'OUT';
  amount: number;
  reference_id: string;
  created_at: string;
}

export interface UserWallet {
  balance: number;
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  transactions: UserWalletTransaction[];
}
