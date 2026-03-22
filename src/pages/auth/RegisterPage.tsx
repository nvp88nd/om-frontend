import type { RegisterPayload } from '@/interfaces';
import { authApi } from '@/services';
import {
  EyeInvisibleOutlined,
  EyeTwoTone,
  LockOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  UserOutlined
} from '@ant-design/icons';
import { Button, Card, Checkbox, Col, Form, Input, message, Row, Typography, Divider } from 'antd';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const RegisterPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const onFinish = async (values: any) => {
    if (!values.terms) {
      message.warning('Bạn cần đồng ý với các điều khoản của OpenMarket!');
      return;
    }

    setIsLoading(true);
    try {
      const registerData: RegisterPayload = {
        email: values.account, // Tài khoản có thể là email hoặc số điện thoại tùy backend xử lý
        password: values.password,
        full_name: values.fullName
      };

      await authApi.register(registerData);
      message.success('Đăng ký tài khoản thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (error: any) {
      console.error('Registration failed:', error);
      message.error(error.message || 'Đăng ký thất bại. Vui lòng thử lại sau!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-[500px] mx-auto py-8 lg:py-12">
      {/* Page Title */}
      <div className="text-center mb-8">
        <Title level={2} className="!mb-2 !font-bold">Đăng ký tài khoản</Title>
        <Paragraph type="secondary" className="text-base">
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
            {/* Account Input */}
            <Form.Item
              label={<span className="font-medium text-slate-700">Số điện thoại / Email</span>}
              name="account"
              rules={[{ required: true, message: 'Vui lòng nhập số điện thoại hoặc email!' }]}
            >
              <Input
                prefix={<PhoneOutlined className="text-slate-400 mr-2" />}
                placeholder="Nhập số điện thoại hoặc email của bạn"
                className="rounded-lg h-12"
              />
            </Form.Item>

            {/* OTP Section (Placeholder for future implementation) */}
            <Row gutter={12}>
              <Col xs={16}>
                <Form.Item
                  label={<span className="font-medium text-slate-700">Mã xác nhận (OTP)</span>}
                  name="otp"
                  rules={[{ required: true, message: 'Vui lòng nhập mã OTP!' }]}
                >
                  <Input
                    prefix={<SafetyCertificateOutlined className="text-slate-400 mr-2" />}
                    placeholder="Nhập mã 6 số"
                    className="rounded-lg h-12"
                  />
                </Form.Item>
              </Col>
              <Col xs={8} className="flex items-end pb-6">
                <Button block className="h-12 border-primary text-primary hover:text-primary-dark font-bold bg-orange-50/50">
                  Gửi mã
                </Button>
              </Col>
            </Row>

            {/* Full Name */}
            <Form.Item
              label={<span className="font-medium text-slate-700">Họ và tên</span>}
              name="fullName"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
            >
              <Input
                prefix={<UserOutlined className="text-slate-400 mr-2" />}
                placeholder="Ví dụ: Nguyễn Văn A"
                className="rounded-lg h-12"
              />
            </Form.Item>

            {/* Password */}
            <Form.Item
              label={<span className="font-medium text-slate-700">Mật khẩu</span>}
              name="password"
              extra={<Text type="secondary" className="text-xs">Mật khẩu tối thiểu 6 ký tự.</Text>}
              rules={[{ required: true, min: 6, message: 'Mật khẩu phải từ 6 ký tự trở lên!' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-slate-400 mr-2" />}
                placeholder="Tạo mật khẩu bảo mật"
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
