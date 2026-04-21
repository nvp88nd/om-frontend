import ProductListPage from '@/pages/product/ProductListPage';
import ProductDetailPage from '@/pages/product/ProductDetailPage';
import CategoryPage from '@/pages/product/CategoryPage';
import ShopPublicPage from '@/pages/product/ShopPublicPage';
import type { RouteObject } from 'react-router-dom';

export const productRoutes: RouteObject[] = [
  {
    path: 'products',
    element: <ProductListPage />,
  },
  {
    path: 'products/:id',
    element: <ProductDetailPage />,
  },
  {
    path: 'categories',
    element: <CategoryPage />,
  },
  {
    path: 'categories/:categoryId',
    element: <ProductListPage />,
  },
  {
    path: 'shops/:shopId',
    element: <ShopPublicPage />,
  },
];
