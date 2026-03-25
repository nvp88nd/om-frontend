import type { RegisterPayload } from '@/interfaces';
import { authApi } from '@/services';
import {
  CheckCircleOutlined,
  EyeInvisibleOutlined,
  EyeTwoTone,
  LockOutlined,
  MailOutlined
} from '@ant-design/icons';
import { Button, Card, Checkbox, Divider, Form, Input, message, Typography } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const { Title, Paragraph, Text } = Typography;

const RegisterPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  const onFinish = async (values: any) => {
    if (!values.terms) {
      message.warning('Bạn cần đồng ý với các điều khoản của OpenMarket!');
      return;
    }

    setIsLoading(true);
    try {
      // Tạm thời lấy phần trước dấu @ của email làm full_name để pass qua validation của backend hiện tại
      const defaultFullName = values.email.split('@')[0];
      
      const registerData: RegisterPayload = {
        email: values.email,
        password: values.password,
        confirm_password: values.confirmPassword,
        full_name: defaultFullName
      };

      await authApi.register(registerData);
      setRegisteredEmail(values.email);
      setIsRegistered(true);
      message.success('Đăng ký tài khoản thành công!');
    } catch (error: any) {
      console.error('Registration failed:', error);
      message.error(error.message || 'Đăng ký thất bại. Vui lòng thử lại sau!');
    } finally {
      setIsLoading(false);
    }
  };

  if (isRegistered) {
    return (
      <div className="max-w-[500px] mx-auto py-12 lg:py-20">
        <Card className="rounded-2xl shadow-2xl border-none text-center p-8 bg-gradient-to-b from-white to-orange-50">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircleOutlined className="text-4xl text-green-500" />
            </div>
            <Title level={2} className="!mb-4 !font-bold">Xác thực email của bạn</Title>
            <Paragraph className="text-base text-slate-600 mb-8">
              Chúng tôi đã gửi một email xác thực đến địa chỉ: <br />
              <strong className="text-slate-800">{registeredEmail}</strong>
            </Paragraph>
            <Paragraph className="text-sm text-slate-500 bg-white/50 p-4 rounded-xl border border-dashed border-orange-200">
              Vui lòng kiểm tra hộp thư đến (hoặc thư rác) và nhấn vào nút xác nhận trong email để kích hoạt tài khoản của bạn.
            </Paragraph>
          </div>

          <div className="space-y-4">
            <Button
              type="primary"
              size="large"
              block
              className="h-12 font-bold rounded-lg shadow-lg shadow-orange-200"
              onClick={() => window.open(`https://mail.google.com/`, '_blank')}
            >
              Mở hộp thư ngay
            </Button>
            <Button
              type="link"
              className="text-primary font-medium"
              onClick={() => {
                // Future implementation: resend verification email
                message.info('Yêu cầu gửi lại email đã được gửi!');
              }}
            >
              Tôi không nhận được email? Gửi lại
            </Button>
          </div>

          <Divider className="my-8" />

          <Link to="/login" className="text-slate-500 hover:text-primary font-medium flex items-center justify-center gap-2">
            Quay lại trang đăng nhập
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-[500px] mx-auto py-8 lg:py-12">
      {/* Page Title */}
      <div className="text-center mb-8">
        <Title level={2} className="!mb-2 !font-bold">Đăng ký tài khoản</Title>
        <Paragraph type="secondary" className="text-base text-slate-500">
          Trở thành thành viên của OpenMarket ngay hôm nay
        </Paragraph>
      </div>

      {/* Form Container */}
      <Card className="rounded-2xl shadow-xl border-slate-100 overflow-hidden p-2 sm:p-4">
        <div className="p-4">
          <Form
            layout="vertical"
            onFinish={onFinish}
            requiredMark={false}
            size="large"
          >
            {/* Email Input */}
            <Form.Item
              label={<span className="font-medium text-slate-700">Email</span>}
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không đúng định dạng!' }
              ]}
            >
              <Input
                prefix={<MailOutlined className="text-slate-400 mr-2" />}
                placeholder="Nhập email của bạn"
                className="rounded-lg h-12"
              />
            </Form.Item>

            {/* Password */}
            <Form.Item
              label={<span className="font-medium text-slate-700">Mật khẩu</span>}
              name="password"
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu!' },
                { min: 6, message: 'Mật khẩu phải từ 6 ký tự trở lên!' }
              ]}
              extra={<Text type="secondary" className="text-xs">Sử dụng ít nhất 6 ký tự.</Text>}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400 mr-2" />}
                placeholder="Tạo mật khẩu bảo mật"
                className="rounded-lg h-12"
                iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
              />
            </Form.Item>

            {/* Confirm Password */}
            <Form.Item
              label={<span className="font-medium text-slate-700">Xác nhận mật khẩu</span>}
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: 'Vui lòng nhập lại mật khẩu!' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('Mật khẩu nhập lại không khớp!'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400 mr-2" />}
                placeholder="Nhập lại mật khẩu"
                className="rounded-lg h-12"
                iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
              />
            </Form.Item>

            {/* Terms Agreement */}
            <Form.Item name="terms" valuePropName="checked" className="mb-6">
              <Checkbox className="text-slate-600 text-sm">
                Tôi đồng ý với các <Link to="/terms" className="text-primary hover:underline font-medium">Điều khoản</Link> & <Link to="/policy" className="text-primary hover:underline font-medium">Chính sách</Link> của OpenMarket.
              </Checkbox>
            </Form.Item>

            {/* Submit Button */}
            <Form.Item className="mb-4">
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={isLoading}
                className="h-12 font-bold text-base rounded-lg shadow-lg shadow-orange-200 border-none"
              >
                Đăng ký ngay
              </Button>
            </Form.Item>

            <Divider plain className="text-slate-400 text-xs my-6">Bạn đã có tài khoản?</Divider>

            {/* Login Link */}
            <div className="text-center">
              <Link to="/login" className="font-bold text-primary hover:text-primary-dark transition-colors">
                Quay lại đăng nhập
              </Link>
            </div>
          </Form>
        </div>
      </Card>

      {/* Footer Links */}
      <div className="mt-8 flex justify-center gap-6 text-xs text-slate-400">
        <Link to="/help" className="hover:text-slate-600">Trung tâm trợ giúp</Link>
        <Link to="/terms" className="hover:text-slate-600">Điều khoản sử dụng</Link>
        <Link to="/privacy" className="hover:text-slate-600">Chính sách bảo mật</Link>
      </div>
    </div>
  );
};

export default RegisterPage;
