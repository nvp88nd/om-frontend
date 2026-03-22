export interface ApiErrorBody {
  message?: string;
}

export interface ApiErrorResponse {
  status?: number;
  message: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  status?: number;
}
