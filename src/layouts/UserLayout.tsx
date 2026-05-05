import { useAuth } from '@/contexts/AuthContext';
import {
  EnvironmentOutlined,
  HistoryOutlined,
  LockOutlined,
  MenuUnfoldOutlined,
  MessageOutlined,
  WalletOutlined,
  TagOutlined,
  UserOutlined
} from '@ant-design/icons';
import { Avatar, Button, Drawer, Layout, Menu, Typography } from 'antd';
import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

const { Content, Sider } = Layout;
const { Title, Text } = Typography;

const UserLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const selectedMenuKey = location.pathname.startsWith('/user/orders')
    ? '/user/orders'
    : location.pathname;

  const menuItems = [
    {
      key: '/user/profile',
      icon: <UserOutlined />,
      label: <Link to="/user/profile" onClick={() => setIsMobileSidebarOpen(false)}>Hồ sơ của tôi</Link>,
    },
    {
      key: '/user/address',
      icon: <EnvironmentOutlined />,
      label: <Link to="/user/address" onClick={() => setIsMobileSidebarOpen(false)}>Địa chỉ</Link>,
    },
    ...(user?.role?.code === 'USER' ? [{
      key: '/user/wallet',
      icon: <WalletOutlined />,
      label: <Link to="/user/wallet" onClick={() => setIsMobileSidebarOpen(false)}>Ví OpenMarket</Link>,
    }] : []),
    {
      key: '/user/vouchers',
      icon: <TagOutlined />,
      label: <Link to="/user/vouchers" onClick={() => setIsMobileSidebarOpen(false)}>Kho Voucher</Link>,
    },
    {
      key: '/user/chat',
      icon: <MessageOutlined />,
      label: <Link to="/user/chat" onClick={() => setIsMobileSidebarOpen(false)}>Tin nhắn (Chat)</Link>,
    },
    {
      key: '/user/change-password',
      icon: <LockOutlined />,
      label: <Link to="/user/change-password" onClick={() => setIsMobileSidebarOpen(false)}>Đổi mật khẩu</Link>,
    },
    {
      key: '/user/orders',
      icon: <HistoryOutlined />,
      label: <Link to="/user/orders" onClick={() => setIsMobileSidebarOpen(false)}>Lịch sử đơn hàng</Link>,
    },
    // {
    //   key: '/user/notifications',
    //   icon: <BellOutlined />,
    //   label: <Link to="/user/notifications" onClick={() => setIsMobileSidebarOpen(false)}>Thông báo</Link>,
    // },
    // {
    //   key: '/user/wishlist',
    //   icon: <HeartOutlined />,
    //   label: <Link to="/user/wishlist" onClick={() => setIsMobileSidebarOpen(false)}>Sản phẩm yêu thích</Link>,
    // },
  ];

  return (
    <div className="container mx-auto">
      <Layout className="bg-transparent lg:flex-row flex-col gap-4 sm:gap-8" hasSider>

        {/* Mobile Sidebar Toggle */}
        <div className="hidden mb-2">
          <Button
            icon={<MenuUnfoldOutlined />}
            onClick={() => setIsMobileSidebarOpen(true)}
            className="flex items-center gap-2 font-medium"
          >
            Danh mục tài khoản
          </Button>
        </div>

        {/* Desktop Sidebar */}
        <Sider
          width={280}
          theme="light"
          className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hidden lg:block"
          style={{ height: 'fit-content' }}
        >
          <div className="flex items-center gap-4 p-6 border-b border-slate-50">
            <Avatar
              size={48}
              src={user?.avatar_url}
              icon={<UserOutlined />}
              className="bg-orange-100 text-primary border border-orange-200"
            />
            <div className="overflow-hidden">
              <Title level={5} className="!m-0 truncate text-sm">{user?.full_name || 'Người dùng'}</Title>
              <Text type="secondary" className="text-xs truncate block">{user?.email}</Text>
            </div>
          </div>

          <Menu
            mode="inline"
            theme="light"
            selectedKeys={[selectedMenuKey]}
            items={menuItems}
            className="border-none p-2"
          />
        </Sider>

        {/* Mobile Sidebar Drawer */}
        <Drawer
          title="Tài khoản của tôi"
          placement="left"
          onClose={() => setIsMobileSidebarOpen(false)}
          open={isMobileSidebarOpen}
          width={280}
          bodyStyle={{ padding: 0 }}
        >
          <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center gap-4">
            <Avatar size={48} src={user?.avatar_url} icon={<UserOutlined />} className="bg-primary" />
            <div className="overflow-hidden">
              <div className="font-bold truncate">{user?.full_name}</div>
              <div className="text-xs text-slate-500 truncate">{user?.email}</div>
            </div>
          </div>
          <Menu
            mode="inline"
            selectedKeys={[selectedMenuKey]}
            items={menuItems}
            className="border-none p-2"
          />
        </Drawer>

        <Content className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-8 min-h-[500px] w-full">
          <Outlet />
        </Content>
      </Layout>
    </div>
  );
};

export default UserLayout;
