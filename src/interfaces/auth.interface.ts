export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  confirm_password?: string;
}

export interface RefreshTokenPayload {
  refreshToken: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface AuthResponse {
  message: string;
  user: {
    id: string;
    email: string;
    full_name: any;
    phone: string | null;
    is_phone_verified: boolean;
    avatar_url: string | null;
    status: number;
    created_at: string;
    updated_at: string;
  };
  accessToken: string;
  refreshToken: string;
}
