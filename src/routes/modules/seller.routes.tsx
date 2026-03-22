import SellerLayout from '@/layouts/SellerLayout';
import SellerDashboardPage from '@/pages/seller/SellerDashboardPage';
import ProductManagementPage from '@/pages/seller/ProductManagementPage';
import ProductEditorPage from '@/pages/seller/ProductEditorPage';
import OrderManagementPage from '@/pages/seller/OrderManagementPage';
import SellerFinancePage from '@/pages/seller/SellerFinancePage';
import SellerAnalyticsPage from '@/pages/seller/SellerAnalyticsPage';
import SellerRegistrationPage from '@/pages/seller/SellerRegistrationPage';
import type { RouteObject } from 'react-router-dom';

export const sellerRoutes: RouteObject[] = [
  {
    path: 'seller-registration',
    element: <SellerRegistrationPage />,
  },
  {
    path: 'seller-center',
    element: <SellerLayout />,
    children: [
      {
        path: 'dashboard',
        element: <SellerDashboardPage />,
      },
      {
        path: 'products',
        element: <ProductManagementPage />,
      },
      {
        path: 'products/create',
        element: <ProductEditorPage />,
      },
      {
        path: 'products/edit/:id',
        element: <ProductEditorPage />,
      },
      {
        path: 'orders',
        element: <OrderManagementPage />,
      },
      {
        path: 'finance',
        element: <SellerFinancePage />,
      },
      {
        path: 'analytics',
        element: <SellerAnalyticsPage />,
      },
      {
        path: 'profile',
        element: <div>Trang Hồ sơ Shop (Coming Soon)</div>,
      },
      {
        path: 'settings',
        element: <div>Trang Thiết lập Shop (Coming Soon)</div>,
      },
    ],
  },
];
