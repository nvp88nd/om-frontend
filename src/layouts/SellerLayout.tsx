import { useAuth } from '@/contexts/AuthContext';
import {
  ArrowLeftOutlined,
  BarChartOutlined,
  BellOutlined,
  DashboardOutlined,
  DollarCircleOutlined,
  GiftOutlined,
  LogoutOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  Avatar,
  Button,
  Dropdown,
  Layout,
  Menu,
  Space,
  Typography,
  message,
  type MenuProps,
} from 'antd';
import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const SellerLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const selectedMenuKey = useMemo(() => {
    if (location.pathname.startsWith('/seller-center/products/edit')) {
      return '/seller-center/products';
    }
    return location.pathname;
  }, [location.pathname]);

  const menuItems = [
    {
      key: '/seller-center/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/seller-center/dashboard">Tổng quan</Link>,
    },
    {
      key: 'products-group',
      icon: <ShoppingOutlined />,
      label: 'Quản lý sản phẩm',
      children: [
        {
          key: '/seller-center/products',
          label: <Link to="/seller-center/products">Tất cả sản phẩm</Link>,
        },
        {
          key: '/seller-center/products/create',
          label: <Link to="/seller-center/products/create">Thêm sản phẩm mới</Link>,
        },
      ],
    },
    {
      key: '/seller-center/orders',
      icon: <UnorderedListOutlined />,
      label: <Link to="/seller-center/orders">Quản lý đơn hàng</Link>,
    },
    {
      key: '/seller-center/finance',
      icon: <DollarCircleOutlined />,
      label: <Link to="/seller-center/finance">Tài chính & Ví</Link>,
    },
    {
      key: '/seller-center/promotions',
      icon: <GiftOutlined />,
      label: <Link to="/seller-center/promotions">Khuyến mãi & Voucher</Link>,
    },
    {
      key: '/seller-center/analytics',
      icon: <BarChartOutlined />,
      label: <Link to="/seller-center/analytics">Phân tích & Báo cáo</Link>,
    },
    {
      key: '/seller-center/profile',
      icon: <ShopOutlined />,
      label: <Link to="/seller-center/profile">Hồ sơ Shop</Link>,
    },
    // {
    //   key: '/seller-center/settings',
    //   icon: <SettingOutlined />,
    //   label: <Link to="/seller-center/settings">Thiết lập Shop</Link>,
    // },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'back-home',
      label: <Link to="/">Quay lại OpenMarket</Link>,
      icon: <ArrowLeftOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Đăng xuất',
      icon: <LogoutOutlined />,
      danger: true,
      onClick: () => {
        logout();
        message.success('Đã đăng xuất!');
        navigate('/login');
      },
    },
  ];

  return (
    <Layout className="h-screen overflow-hidden bg-slate-50">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={260}
        theme="light"
        className="min-h-screen fixed left-0 top-0 bottom-0 z-50 border-r border-slate-100 shadow-sm overflow-auto"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <ShopOutlined className="text-white text-lg" />
          </div>
          {!collapsed && (
            <Title level={4} className="!m-0 !text-primary !font-black tracking-tight uppercase">
              Seller Center
            </Title>
          )}
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedMenuKey]}
          defaultOpenKeys={['products-group']}
          items={menuItems}
          className="border-none px-2"
        />
      </Sider>

      <Layout
        style={{
          transition: 'margin-left 0.2s',
          height: '100vh',
        }}
      >
        <Header className="sticky top-0 z-40 bg-white p-0 h-16 flex items-center justify-between px-6 border-b border-slate-100 shadow-sm">
          <div className="flex items-center gap-4">
            <Button
              type="text"
              icon={<MenuUnfoldOutlined className={collapsed ? 'rotate-180' : ''} />}
              onClick={() => setCollapsed(!collapsed)}
              className="text-lg w-10 h-10 flex items-center justify-center"
            />
            <Text className="text-slate-400 font-medium">Xin chào, {user?.full_name}</Text>
          </div>

          <div className="flex items-center gap-6">
            <Button type="text" icon={<BellOutlined className="text-xl" />} />
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
              <Space className="cursor-pointer">
                <Avatar src={user?.avatar_url} icon={<UserOutlined />} className="bg-primary shadow-sm" />
                <span className="hidden sm:inline-block font-bold text-slate-700">Shop OpenMarket</span>
              </Space>
            </Dropdown>
          </div>
        </Header>

        <Content className="p-6 md:p-8 overflow-y-auto h-[calc(100vh-64px)]">
          <div className="max-w-[1400px] mx-auto">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default SellerLayout;
