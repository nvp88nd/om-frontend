import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { notificationApi } from '@/services';
import { readAdminSystemSettings } from '@/utils/siteSettings';
import {
  AppstoreOutlined,
  BellOutlined,
  LogoutOutlined,
  SafetyCertificateOutlined,
  SearchOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  UserOutlined
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Avatar, Badge, Button, Drawer, Dropdown, Input, Layout, Menu, Space, message } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';

const { Header, Content, Footer } = Layout;

const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { itemsCount } = useCart();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [headerSearch, setHeaderSearch] = useState(() => new URLSearchParams(location.search).get('q') || '');
  const systemSettings = readAdminSystemSettings();

  const fetchUnreadCount = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    try {
      const response = await notificationApi.getUnreadCount();
      setUnreadCount(Number(response?.count || 0));
    } catch {
      setUnreadCount(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void fetchUnreadCount();
  }, [fetchUnreadCount]);

  const handleSubmitSearch = () => {
    const keyword = headerSearch.trim();
    if (!keyword) {
      navigate('/products');
      return;
    }

    navigate(`/products?q=${encodeURIComponent(keyword)}`);
  };

  const handleLogout = () => {
    logout();
    message.success('Đã đăng xuất thành công!');
    navigate('/login');
    setIsMobileMenuOpen(false);
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: <Link to="/user/profile">Thông tin cá nhân</Link>,
      icon: <UserOutlined />,
    },
    // {
    //   key: 'notifications',
    //   label: <Link to="/user/notifications">Thông báo của tôi</Link>,
    //   icon: <BellOutlined />,
    // },
    ...(user?.role?.code === 'ADMIN' ? [{
      key: 'admin-panel',
      label: <Link to="/admin/dashboard">Quản trị hệ thống</Link>,
      icon: <SafetyCertificateOutlined />,
    }] : []),
    ...(user?.role?.code === 'SHOP_OWNER' ? [{
      key: 'seller-panel',
      label: <Link to="/seller-center/dashboard">Quản lý gian hàng</Link>,
      icon: <SafetyCertificateOutlined />,
    }] : []),
    {
      key: 'address',
      label: <Link to="/user/address">Địa chỉ của tôi</Link>,
      icon: <SettingOutlined />,
    },
    {
      key: 'logout',
      label: 'Đăng xuất',
      icon: <LogoutOutlined />,
      onClick: handleLogout,
      danger: true,
    },
  ];

  const navLinks = [
    { to: '/categories', icon: <AppstoreOutlined />, label: 'Danh mục' },
    { to: '/cart', icon: <ShoppingCartOutlined />, label: 'Giỏ hàng', count: itemsCount },
  ];

  return (
    <Layout className="min-h-screen flex flex-col bg-white">
      {/* Sticky Header */}
      <Header className="sticky top-0 z-50 px-0 w-full bg-white border-b border-slate-100 h-16 flex items-center shadow-sm">
        <div className="max-w-[1400px] w-full mx-auto flex items-center justify-between gap-4">

          {/* Left: Logo & Mobile Menu Toggle */}
          <div className="flex items-center gap-2">
            {/* <Button
              type="text"
              icon={<MenuOutlined className="text-xl" />}
              className="hidden md:inline-flex p-0 w-10 h-10"
              onClick={() => setIsMobileMenuOpen(true)}
            /> */}
            <Link to="/" className="flex items-center gap-2 text-primary hover:text-primary-dark transition-colors select-none">
              <div className="w-8 h-8">
                {/* <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" fill="#fb923c"></path>
                </svg> */}
                <img src="/favicon.svg" alt="" />
              </div>
              <h2 className="text-xl font-bold tracking-tight m-0 text-slate-900 hidden lg:block">OpenMarket</h2>
            </Link>
          </div>

          {/* Center: Search Bar (Responsive) */}
          <div className="flex-1 max-w-[600px] mx-2 sm:mx-4">
            <div className="flex w-full ring-1 ring-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary transition-all bg-slate-50/50">
              <Input
                placeholder="Tìm sản phẩm, thương hiệu..."
                variant="borderless"
                prefix={<SearchOutlined className="text-slate-400 mr-1" />}
                className="flex-1 h-10 px-2"
                value={headerSearch}
                onChange={(event) => setHeaderSearch(event.target.value)}
                onPressEnter={handleSubmitSearch}
              />
              <Button
                type="primary"
                className="h-10 px-3 sm:px-6 rounded-l-none font-medium border-none hidden sm:block"
                onClick={handleSubmitSearch}
              >
                Tìm kiếm
              </Button>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-6 mr-2">
              {user?.role?.code === 'SHOP_OWNER' ? (
                <Link to="/seller-center/dashboard" className="text-primary hover:text-primary-dark text-sm font-bold flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-full transition-all">
                  <ShopOutlined /> Kênh người bán
                </Link>
              ) : user && systemSettings.allowSellerRegistration ? (
                <Link to="/seller-registration" className="text-primary hover:text-primary-dark text-sm font-bold flex items-center gap-1 bg-orange-50 px-3 py-1.5 rounded-full transition-all">
                  <ShopOutlined /> Bán hàng cùng OpenMarket
                </Link>
              ) : null}
              {navLinks.map(link => (
                <Link key={link.to} to={link.to} className="flex items-center gap-1 text-slate-700 hover:text-primary text-sm font-medium transition-colors">
                  {link.count !== undefined ? (
                    <Badge count={link.count} size="small" offset={[5, 0]}>
                      {link.icon}
                    </Badge>
                  ) : (
                    <span className="text-lg">{link.icon}</span>
                  )}
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Mobile Cart Icon (Always visible if not in nav) */}
            {/* <Space size={8}>
              {isAuthenticated && (
                <Link to="/user/notifications" className="flex items-center text-slate-700 hover:text-primary transition-colors p-2">
                  <Badge count={unreadCount} size="small">
                    <BellOutlined className="text-2xl" />
                  </Badge>
                </Link>
              )}
              <Link to="/cart" className="lg:hidden flex items-center text-slate-700 hover:text-primary transition-colors p-2">
                <Badge count={itemsCount} size="small">
                  <ShoppingCartOutlined className="text-2xl" />
                </Badge>
              </Link>
            </Space> */}

            <div className="flex items-center">
              {isAuthenticated ? (
                <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow trigger={['click']}>
                  <Space className="cursor-pointer">
                    <Avatar
                      src={user?.avatar_url}
                      icon={!user?.avatar_url && <UserOutlined />}
                      className="bg-primary border border-orange-200 shadow-sm"
                    />
                    <span className="hidden md:inline-block font-medium text-slate-700">
                      {user?.full_name}
                    </span>
                  </Space>
                </Dropdown>
              ) : (
                <div className="flex gap-2">
                  <Button
                    type="primary"
                    className="font-bold h-9 px-3 sm:px-4"
                    onClick={() => navigate('/login')}
                  >
                    Đăng nhập
                  </Button>
                  <Button
                    className="hidden xs:block font-bold h-9 px-4 bg-orange-50 text-primary border-none hover:!bg-orange-100"
                    onClick={() => navigate('/register')}
                  >
                    Đăng ký
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Header>

      {/* Mobile Menu Drawer */}
      <Drawer
        title={
          <div className="flex items-center gap-2 text-primary">
            <div className="w-6 h-6">
              <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" fill="currentColor"></path>
              </svg>
            </div>
            <span className="font-bold text-slate-900">OpenMarket</span>
          </div>
        }
        placement="left"
        onClose={() => setIsMobileMenuOpen(false)}
        open={isMobileMenuOpen}
        width={280}
        bodyStyle={{ padding: 0 }}
      >
        <div className="p-4 bg-slate-50 border-b border-slate-100">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Avatar size={48} src={user?.avatar_url} icon={<UserOutlined />} />
              <div>
                <div className="font-bold text-slate-900">{user?.full_name}</div>
                <div className="text-xs text-slate-500">{user?.email}</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Button type="primary" onClick={() => { navigate('/login'); setIsMobileMenuOpen(false); }}>Đăng nhập</Button>
              <Button onClick={() => { navigate('/register'); setIsMobileMenuOpen(false); }}>Đăng ký</Button>
            </div>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={[
            { key: '/', label: <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>Trang chủ</Link>, icon: <ShopOutlined /> },
            { key: '/categories', label: <Link to="/categories" onClick={() => setIsMobileMenuOpen(false)}>Danh mục sản phẩm</Link>, icon: <AppstoreOutlined /> },
            { key: '/cart', label: <Link to="/cart" onClick={() => setIsMobileMenuOpen(false)}>Giỏ hàng</Link>, icon: <ShoppingCartOutlined /> },
            { key: '/seller-center', label: <Link to="/seller-center" onClick={() => setIsMobileMenuOpen(false)}>Kênh người bán</Link>, icon: <ShopOutlined /> },
            { type: 'divider' },
            ...(isAuthenticated ? [
              { key: '/user/profile', label: <Link to="/user/profile" onClick={() => setIsMobileMenuOpen(false)}>Hồ sơ cá nhân</Link>, icon: <UserOutlined /> },
              { key: '/user/notifications', label: <Link to="/user/notifications" onClick={() => setIsMobileMenuOpen(false)}>Thông báo của tôi</Link>, icon: <BellOutlined /> },
              { key: '/user/address', label: <Link to="/user/address" onClick={() => setIsMobileMenuOpen(false)}>Địa chỉ của tôi</Link>, icon: <SettingOutlined /> },
              { key: 'logout', label: 'Đăng xuất', icon: <LogoutOutlined />, onClick: handleLogout, danger: true },
            ] : [])
          ]}
          className="border-none"
        />
      </Drawer>

      {/* Page Content */}
      <Content className="bg-slate-50 min-h-[calc(100vh-140px)]">
        <div className="max-w-[1400px] mx-auto px-4 md:px-10 lg:px-20 xl:px-40 py-4 sm:py-6">
          <Outlet />
        </div>
      </Content>

      {/* Footer */}
      <Footer className="text-center py-8 text-slate-500 bg-slate-50 border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto">
          <p className="m-0 font-medium">OpenMarket ©{new Date().getFullYear()}</p>
          <p className="text-xs mt-1">KLTN Project | Powered by Ant Design</p>
        </div>
      </Footer>
    </Layout>
  );
};

export default MainLayout;
