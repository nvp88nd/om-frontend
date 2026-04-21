import SellerLayout from '@/layouts/SellerLayout';
import ProductEditorPage from '@/pages/seller/ProductEditorPage';
import OrderManagementPage from '@/pages/seller/OrderManagementPage';
import ProductManagementPage from '@/pages/seller/ProductManagementPage';
import SellerAnalyticsPage from '@/pages/seller/SellerAnalyticsPage';
import SellerDashboardPage from '@/pages/seller/SellerDashboardPage';
import SellerFinancePage from '@/pages/seller/SellerFinancePage';
import SellerProfilePage from '@/pages/seller/SellerProfilePage';
import SellerPromotionManagementPage from '@/pages/seller/SellerPromotionManagementPage';
import SellerRegistrationPage from '@/pages/seller/SellerRegistrationPage';
import SellerSettingsPage from '@/pages/seller/SellerSettingsPage';
import { RequireAuth } from '../RouteGuards';
import type { RouteObject } from 'react-router-dom';

export const sellerRoutes: RouteObject[] = [
  {
    path: 'seller-registration',
    element: <SellerRegistrationPage />,
  },
  {
    path: 'seller-center',
    element: (
      <RequireAuth allowedRoles={['SHOP_OWNER']}>
        <SellerLayout />
      </RequireAuth>
    ),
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
        path: 'promotions',
        element: <SellerPromotionManagementPage />,
      },
      {
        path: 'analytics',
        element: <SellerAnalyticsPage />,
      },
      {
        path: 'profile',
        element: <SellerProfilePage />,
      },
      {
        path: 'settings',
        element: <SellerSettingsPage />,
      },
    ],
  },
];
