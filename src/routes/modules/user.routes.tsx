import UserLayout from '@/layouts/UserLayout';
import ProfilePage from '@/pages/user/ProfilePage';
import AddressPage from '@/pages/user/AddressPage';
import ChangePasswordPage from '@/pages/user/ChangePasswordPage';
import OrderHistoryPage from '@/pages/user/OrderHistoryPage';
import OrderDetailPage from '@/pages/user/OrderDetailPage';
import WalletPage from '@/pages/user/WalletPage';
import WishlistPage from '@/pages/user/WishlistPage';
import NotificationPage from '@/pages/user/NotificationPage';
import VoucherWalletPage from '@/pages/user/VoucherWalletPage';
import ChatPage from '@/pages/user/ChatPage';
import { RequireAuth } from '../RouteGuards';
import { Navigate, type RouteObject } from 'react-router-dom';

export const userRoutes: RouteObject[] = [
  {
    path: 'user',
    element: (
      <RequireAuth>
        <UserLayout />
      </RequireAuth>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/user/profile" replace />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'address',
        element: <AddressPage />,
      },
      {
        path: 'wallet',
        element: <WalletPage />,
      },
      {
        path: 'vouchers',
        element: <VoucherWalletPage />,
      },
      {
        path: 'chat',
        element: <ChatPage />,
      },
      {
        path: 'change-password',
        element: <ChangePasswordPage />,
      },
      {
        path: 'orders',
        element: <OrderHistoryPage />,
      },
      {
        path: 'orders/:id',
        element: <OrderDetailPage />,
      },
      {
        path: 'notifications',
        element: <NotificationPage />,
      },
      {
        path: 'wishlist',
        element: <WishlistPage />,
      },
    ],
  },
];
