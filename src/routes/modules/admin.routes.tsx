import AdminLayout from '@/layouts/AdminLayout';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import UserManagementPage from '@/pages/admin/UserManagementPage';
import ShopApprovalPage from '@/pages/admin/ShopApprovalPage';
import CategoryManagementPage from '@/pages/admin/CategoryManagementPage';
import ProductModerationPage from '@/pages/admin/ProductModerationPage';
import ComplaintResolutionPage from '@/pages/admin/ComplaintResolutionPage';
import AdminFinancePage from '@/pages/admin/AdminFinancePage';
import BannerManagementPage from '@/pages/admin/BannerManagementPage';
import ForbiddenKeywordsPage from '@/pages/admin/ForbiddenKeywordsPage';
import type { RouteObject } from 'react-router-dom';

export const adminRoutes: RouteObject[] = [
  {
    path: 'admin',
    element: <AdminLayout />,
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
        path: 'complaints',
        element: <ComplaintResolutionPage />,
      },
      {
        path: 'finance',
        element: <AdminFinancePage />,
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
        element: <div>Trang Cài đặt hệ thống (Coming Soon)</div>,
      },
    ],
  },
];
