import { useAuth } from '@/contexts/AuthContext';
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  DashboardOutlined,
  FileTextOutlined,
  GiftOutlined,
  LogoutOutlined,
  MenuUnfoldOutlined,
  PartitionOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingOutlined,
  TransactionOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Avatar, Button, Dropdown, Layout, Menu, Space, Typography, message, type MenuProps } from 'antd';
import { useMemo, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const selectedMenuKey = useMemo(() => {
    if (location.pathname.startsWith('/admin/content/')) return location.pathname;
    return location.pathname;
  }, [location.pathname]);

  const menuItems = [
    {
      key: '/admin/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/admin/dashboard">Tổng quan</Link>,
    },
    {
      key: '/admin/users',
      icon: <UserOutlined />,
      label: <Link to="/admin/users">Quản lý người dùng</Link>,
    },
    {
      key: '/admin/shops',
      icon: <ShopOutlined />,
      label: <Link to="/admin/shops">Phê duyệt gian hàng</Link>,
    },
    {
      key: '/admin/categories',
      icon: <AppstoreOutlined />,
      label: <Link to="/admin/categories">Quản lý danh mục</Link>,
    },
    {
      key: '/admin/products',
      icon: <ShoppingOutlined />,
      label: <Link to="/admin/products">Kiểm duyệt sản phẩm</Link>,
    },
    {
      key: '/admin/promotions',
      icon: <GiftOutlined />,
      label: <Link to="/admin/promotions">Khuyến mãi & Voucher</Link>,
    },
    {
      key: '/admin/complaints',
      icon: <SafetyCertificateOutlined />,
      label: <Link to="/admin/complaints">Xử lý khiếu nại</Link>,
    },
    {
      key: '/admin/return-requests',
      icon: <SafetyCertificateOutlined />,
      label: <Link to="/admin/return-requests">Trả hàng & hoàn tiền</Link>,
    },
    {
      key: '/admin/finance',
      icon: <TransactionOutlined />,
      label: <Link to="/admin/finance">Tài chính & Đối soát</Link>,
    },
    // {
    //   key: '/admin/permissions',
    //   icon: <PartitionOutlined />,
    //   label: <Link to="/admin/permissions">Phân quyền Role</Link>,
    // },
    {
      key: '/admin/content',
      icon: <FileTextOutlined />,
      label: 'Quản lý nội dung',
      children: [
        { key: '/admin/content/banners', label: <Link to="/admin/content/banners">Banner & Quảng cáo</Link> },
        { key: '/admin/content/keywords', label: <Link to="/admin/content/keywords">Từ khóa bị cấm</Link> },
      ],
    },
    // {
    //   key: '/admin/settings',
    //   icon: <SettingOutlined />,
    //   label: <Link to="/admin/settings">Cài đặt hệ thống</Link>,
    // },
  ];

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: 'Hồ sơ cá nhân',
      icon: <UserOutlined />,
    },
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
        message.success('Đã đăng xuất quản trị!');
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
        theme="dark"
        className="min-h-screen fixed left-0 top-0 bottom-0 z-50 shadow-xl overflow-auto"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
            <SafetyCertificateOutlined className="text-slate-900 text-lg" />
          </div>
          {!collapsed && (
            <Title level={4} className="!m-0 !text-white !font-black tracking-tight uppercase text-sm">
              Admin Panel
            </Title>
          )}
        </div>

        <Menu theme="dark" mode="inline" selectedKeys={[selectedMenuKey]} items={menuItems} className="border-none" />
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
          </div>

          <div className="flex items-center gap-6">
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
              <Space className="cursor-pointer">
                <Avatar src={user?.avatar_url} icon={<UserOutlined />} className="bg-slate-800 shadow-sm" />
                <div className="hidden sm:flex flex-col items-start leading-none">
                  <span className="font-bold text-slate-700 text-sm">{user?.full_name || 'Quản trị viên'}</span>
                  <Text type="secondary" className="text-[10px]">
                    Admin
                  </Text>
                </div>
              </Space>
            </Dropdown>
          </div>
        </Header>

        <Content className="p-6 overflow-y-auto h-[calc(100vh-64px)]">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
