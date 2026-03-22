import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '@/layouts/MainLayout';
import HomePage from '@/pages/home/HomePage';
import NotFoundPage from '@/pages/error/NotFoundPage';
import { authRoutes, userRoutes, productRoutes, cartRoutes, sellerRoutes, adminRoutes } from './modules';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      ...authRoutes,
      ...userRoutes,
      ...productRoutes,
      ...cartRoutes,
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
  ...sellerRoutes,
  ...adminRoutes,
]);
