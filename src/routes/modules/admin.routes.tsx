import AdminLayout from '@/layouts/AdminLayout';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminFinancePage from '@/pages/admin/AdminFinancePage';
import AdminPromotionManagementPage from '@/pages/admin/AdminPromotionManagementPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';
import BannerManagementPage from '@/pages/admin/BannerManagementPage';
import CategoryManagementPage from '@/pages/admin/CategoryManagementPage';
import ComplaintResolutionPage from '@/pages/admin/ComplaintResolutionPage';
import ReturnRequestManagementPage from '@/pages/admin/ReturnRequestManagementPage';
import ForbiddenKeywordsPage from '@/pages/admin/ForbiddenKeywordsPage';
import ProductModerationPage from '@/pages/admin/ProductModerationPage';
import RolePermissionManagementPage from '@/pages/admin/RolePermissionManagementPage';
import ShopApprovalPage from '@/pages/admin/ShopApprovalPage';
import UserManagementPage from '@/pages/admin/UserManagementPage';
import { RequireAuth } from '../RouteGuards';
import type { RouteObject } from 'react-router-dom';

export const adminRoutes: RouteObject[] = [
  {
    path: 'admin',
    element: (
      <RequireAuth allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      {
        path: 'dashboard',
        element: <AdminDashboardPage />,
      },
      {
        path: 'users',
        element: <UserManagementPage />,
      },
      {
        path: 'shops',
        element: <ShopApprovalPage />,
      },
      {
        path: 'categories',
        element: <CategoryManagementPage />,
      },
      {
        path: 'products',
        element: <ProductModerationPage />,
      },
      {
        path: 'promotions',
        element: <AdminPromotionManagementPage />,
      },
      {
        path: 'complaints',
        element: <ComplaintResolutionPage />,
      },
      {
        path: 'return-requests',
        element: <ReturnRequestManagementPage />,
      },
      {
        path: 'finance',
        element: <AdminFinancePage />,
      },
      {
        path: 'permissions',
        element: <RolePermissionManagementPage />,
      },
      {
        path: 'content/banners',
        element: <BannerManagementPage />,
      },
      {
        path: 'content/keywords',
        element: <ForbiddenKeywordsPage />,
      },
      {
        path: 'settings',
        element: <AdminSettingsPage />,
      },
    ],
  },
];
