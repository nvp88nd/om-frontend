export enum ProductStatus {
  DRAFT = 0,
  PENDING = 1,
  APPROVED = 2,
  REJECTED = 3,
}

export interface ProductVariant {
  id?: string;
  sku?: string;
  price: number;
  stock: number;
  attribute_value_ids: string[];
}

export interface ProductImage {
  id?: string;
  image_url: string;
  is_main?: boolean;
}

export interface Product {
  id: string;
  shop_id?: string;
  category_id?: string;
  name: string;
  slug: string;
  description?: string;
  base_price: number;
  status: ProductStatus | number | string;
  variants: ProductVariant[];
  images: ProductImage[];
  category?: Category;
  shop?: {
    id: string;
    name: string;
    slug?: string;
  };
  average_rating?: number;
  sold_count?: number;
  createdAt?: string;
  updatedAt?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateProductPayload {
  category_id: string;
  name: string;
  slug: string;
  description?: string;
  base_price: number;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface ProductFilter {
  page?: number;
  limit?: number;
  search?: string;
  category_id?: string;
  shop_id?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: ProductStatus | number;
  sortBy?: 'created_at' | 'base_price' | 'name';
  sortOrder?: 'ASC' | 'DESC';
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Attribute {
  id: string;
  name: string;
  description?: string;
  values?: AttributeValue[];
}

export interface AttributeValue {
  id: string;
  attribute_id: string;
  value: string;
}
