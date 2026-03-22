export enum ProductStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  HIDDEN = 'HIDDEN',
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
  shop_id: string;
  category_id: string;
  name: string;
  slug: string;
  description?: string;
  base_price: number;
  status: ProductStatus;
  variants: ProductVariant[];
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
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
  minPrice?: number;
  maxPrice?: number;
  status?: ProductStatus;
}

export interface Category {
  id: string;
  parent_id?: string;
  name: string;
  slug: string;
  description?: string;
  level: number;
  icon_url?: string;
  is_active: boolean;
  children?: Category[];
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
