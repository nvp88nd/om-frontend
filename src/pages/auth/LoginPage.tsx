import { useAuth } from '@/contexts/AuthContext';
import type { LoginPayload } from '@/interfaces';
import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  LockOutlined,
  ShopOutlined,
  UserOutlined,
  VerifiedOutlined
} from '@ant-design/icons';
import { Button, Divider, Form, Input, message, Typography } from 'antd';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const onFinish = async (values: any) => {
    setIsLoading(true);
    try {
      const loginData: LoginPayload = {
        email: values.account,
        password: values.password
      };
      await login(loginData);
      message.success('Đăng nhập thành công!');
      const redirectPath = (location.state as { from?: string } | null)?.from || '/';
      navigate(redirectPath);
    } catch (error: any) {
      console.error('Login failed:', error);
      message.error(error.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-[calc(100vh-140px)] bg-white rounded-2xl overflow-hidden shadow-xl border border-slate-100">
      {/* Left Side: Marketing (Hidden on mobile) */}
      <div className="hidden lg:flex flex-1 bg-white relative overflow-hidden flex-col justify-between p-12 border-r border-orange-100">
        <div className="z-10">
          <div className="flex items-center gap-3 text-primary mb-8">
            <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
              <ShopOutlined className="text-xl" />
            </div>
            <Title level={4} className="!m-0 !text-slate-900 !font-bold tracking-tight">OpenMarket</Title>
          </div>

          <h1 className="text-5xl font-black leading-tight tracking-tight mb-6 text-slate-900">
            Mua sắm dễ dàng,<br />
            <span className="text-primary">kết nối cộng đồng.</span>
          </h1>

          <Paragraph className="text-lg text-slate-600 max-w-md leading-relaxed">
            Khám phá hàng ngàn sản phẩm độc đáo từ những người bán hàng địa phương và thương hiệu yêu thích của bạn.
          </Paragraph>
        </div>

        {/* Illustration Placeholder/Image */}
        <div className="relative w-full h-80 mt-auto rounded-2xl overflow-hidden shadow-2xl shadow-orange-900/10">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/src/design/image.png')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">

            <div className="text-white">
              <div className="flex items-center gap-2 mb-2">
                <VerifiedOutlined className="text-primary" />
                <span className="font-bold text-sm uppercase tracking-wider">Đối tác tin cậy</span>
              </div>
              <p className="font-medium text-sm opacity-90 m-0">Hơn 5 triệu người dùng tin tưởng OpenMarket mỗi ngày.</p>
            </div>
          </div>
        </div>

        {/* Abstract Background Decor */}
        <div className="absolute inset-0 z-0 opacity-10 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent"></div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 lg:p-20 bg-slate-50/30">
        <div className="w-full max-w-md">
          {/* Mobile Header (Hidden on large screens) */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center text-primary">
                <ShopOutlined />
              </div>
              <Title level={4} className="!m-0 !font-bold">OpenMarket</Title>
            </div>
          </div>

          <div className="text-center lg:text-left mb-10">
            <Title level={2} className="!mb-2 !font-bold">Chào mừng trở lại</Title>
            <Text type="secondary" className="text-base">Vui lòng nhập thông tin để đăng nhập</Text>
          </div>

          <Form
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            requiredMark={false}
            size="large"
          >
            <Form.Item
              label={<span className="font-medium text-slate-700">Email</span>}
              name="account"
              rules={[{ required: true, message: 'Vui lòng nhập email hoặc số điện thoại!' }]}
            >
              <Input
                prefix={<UserOutlined className="text-slate-400 mr-2" />}
                placeholder="example@email.com"
                className="rounded-lg h-12"
              />
            </Form.Item>
            <div className="flex justify-between mb-2">
              <label className="font-medium text-slate-700">Mật khẩu</label>
              <Link to="/forgot-password" className="text-primary font-medium" tabIndex={-1}>
                Quên mật khẩu?
              </Link>
            </div>
            <Form.Item
              // label={
              //   <div className="flex w-full justify-between">
              //     <span className="font-medium text-slate-700">Mật khẩu</span>
              //     <span>
              //       <Link to="/forgot-password" className="text-primary font-medium hover:text-primary-dark">Quên mật khẩu?</Link>
              //     </span>
              //   </div>
              // }
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400 mr-2" />}
                placeholder="••••••••"
                className="rounded-lg h-12"
                iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
              />
            </Form.Item>

            <Form.Item className="mt-8">
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={isLoading}
                className="h-12 font-bold text-base rounded-lg shadow-lg shadow-orange-200 border-none"
              >
                Đăng nhập
              </Button>
            </Form.Item>
          </Form>

          {/* 
          <Divider plain className="text-slate-400 font-normal text-sm my-8">Đăng nhập mạng xã hội sẽ sớm hỗ trợ</Divider>
          <div className="grid grid-cols-1 gap-4 mb-8">
            <Button disabled className="h-12 rounded-lg flex items-center justify-center gap-2 font-semibold">
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
              Google
            </Button>
          </div> */}

          <div className="text-center">
            <Text className="text-slate-600">
              Chưa có tài khoản?
              <Link to="/register" className="font-bold text-primary ml-1 hover:text-primary-dark transition-colors">Đăng ký ngay</Link>
            </Text>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
