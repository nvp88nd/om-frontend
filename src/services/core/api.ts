import type { ApiErrorBody, ApiErrorResponse } from '@/interfaces/api.interface';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import axios from 'axios';

const axiosInstance: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => {
    // Nếu backend trả về dạng { data: ..., message: ... } thì lấy phần data
    if (response.data && Object.prototype.hasOwnProperty.call(response.data, 'data')) {
      return response.data;
    }
    return response;
  },
  (error) => Promise.reject(error),
);

const handleApiError = (error: any) => {
  const status = error.response?.status;
  const message = error.response?.data?.message ?? 'Something went wrong';

  if (status === 401) {
    localStorage.removeItem('access_token');
  }

  const finalError: ApiErrorResponse = { status, message };
  return Promise.reject(finalError);
};

export const api = {
  get: async <T>(
    url: string,
    params?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> => {
    try {
      const response: AxiosResponse<T> = await axiosInstance.get(url, { params, ...config });
      return response.data;
    } catch (error) {
      return handleApiError(error as { response?: { status?: number; data?: ApiErrorBody } });
    }
  },

  post: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response: AxiosResponse<T> = await axiosInstance.post(url, data, config);
      return response.data;
    } catch (error) {
      return handleApiError(error as { response?: { status?: number; data?: ApiErrorBody } });
    }
  },

  postFile: async <T>(url: string, data: FormData, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response: AxiosResponse<T> = await axiosInstance.post(url, data, {
        ...config,
        headers: {
          ...config?.headers,
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      return handleApiError(error as { response?: { status?: number; data?: ApiErrorBody } });
    }
  },

  put: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response: AxiosResponse<T> = await axiosInstance.put(url, data, config);
      return response.data;
    } catch (error) {
      return handleApiError(error as { response?: { status?: number; data?: ApiErrorBody } });
    }
  },

  patch: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response: AxiosResponse<T> = await axiosInstance.patch(url, data, config);
      return response.data;
    } catch (error) {
      return handleApiError(error as { response?: { status?: number; data?: ApiErrorBody } });
    }
  },

  delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    try {
      const response: AxiosResponse<T> = await axiosInstance.delete(url, config);
      return response.data;
    } catch (error) {
      return handleApiError(error as { response?: { status?: number; data?: ApiErrorBody } });
    }
  },
};
