import { api } from './core/api';
import type {
  Product,
  ProductFilter,
  CreateProductPayload,
  ProductStatus,
  Category,
  Attribute
} from '@/interfaces/product.interface';
import type { PaginatedResult } from '@/interfaces/api.interface';

const mapProductFilter = (filter?: ProductFilter) => {
  if (!filter) return undefined;

  return {
    page: filter.page,
    limit: filter.limit,
    search: filter.search,
    category_id: filter.category_id,
    shop_id: filter.shop_id,
    min_price: filter.minPrice,
    max_price: filter.maxPrice,
    status: filter.status,
    sort_by: filter.sortBy,
    sort_order: filter.sortOrder,
  };
};

export const productApi = {
  // Products
  getProducts: (filter?: ProductFilter) =>
    api.get<PaginatedResult<Product>>('/products', mapProductFilter(filter)),
  getMyShopProducts: (filter?: ProductFilter) =>
    api.get<PaginatedResult<Product>>('/products/my-shop', mapProductFilter(filter)),
  getProductById: (id: string) => api.get<Product>(`/products/${id}`),
  getSimilarProducts: (id: string, limit = 6) =>
    api.get<Product[]>(`/products/${id}/similar`, { limit }),
  getFlashSaleProducts: (limit = 6) =>
    api.get<Product[]>('/products/flash-sale', { limit }),
  createProduct: (data: CreateProductPayload) => api.post<Product>('/products', data),
  updateProduct: (id: string, data: Partial<CreateProductPayload>) => api.patch<Product>(`/products/${id}`, data),
  deleteProduct: (id: string) => api.delete<void>(`/products/${id}`),
  updateProductStatus: (id: string, status: ProductStatus) => api.patch<Product>(`/products/${id}/status`, { status }),

  // Categories
  getCategories: () => api.get<Category[]>('/categories'),
  getCategoryById: (id: string) => api.get<Category>(`/categories/${id}`),
  createCategory: (data: Partial<Category>) => api.post<Category>('/categories', data),
  updateCategory: (id: string, data: Partial<Category>) => api.patch<Category>(`/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete<void>(`/categories/${id}`),

  // Attributes
  getAttributes: () => api.get<Attribute[]>('/attributes'),
  getAttributeById: (id: string) => api.get<Attribute>(`/attributes/${id}`),
  createAttribute: (data: Partial<Attribute>) => api.post<Attribute>('/attributes', data),
  updateAttribute: (id: string, data: Partial<Attribute>) => api.patch<Attribute>(`/attributes/${id}`, data),
  deleteAttribute: (id: string) => api.delete<void>(`/attributes/${id}`),
};
