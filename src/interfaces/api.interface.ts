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

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}
