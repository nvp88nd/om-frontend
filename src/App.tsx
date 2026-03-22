import { RouterProvider } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { router } from './routes';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#fb923c', // Orange-400 from Stitch
          borderRadius: 4,
          fontFamily: 'Inter, sans-serif',
        },
        components: {
          Layout: {
            headerBg: '#ffffff',
            bodyBg: '#f8fafc', // slate-50
            footerBg: '#f8fafc',
          },
          Button: {
            colorPrimary: '#fb923c',
            colorPrimaryHover: '#f97316',
            controlHeight: 40,
          },
          Input: {
            controlHeight: 40,
          }
        }
      }}
    >
      <AuthProvider>
        <CartProvider>
          <RouterProvider router={router} />
        </CartProvider>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;
