import { authApi } from '@/services';
import { SafetyOutlined, LoadingOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Result, Spin, Typography, message } from 'antd';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const { Title, Paragraph, Text } = Typography;

const VerifyOtpPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const emailParam = searchParams.get('email');
  
  const [isVerifying, setIsVerifying] = useState(false);
  const [status, setStatus] = useState<'input' | 'success' | 'error'>('input');
  const [errorMessage, setErrorMessage] = useState('');

  const onFinish = async (values: { otp: string }) => {
    if (!emailParam) {
      message.error('Email không hợp lệ. Vui lòng thử lại từ trang đăng ký.');
      return;
    }

    setIsVerifying(true);
    try {
      await authApi.verifyOtp({
        email: emailParam,
        otp: values.otp
      });
      
      setStatus('success');
      message.success('Xác thực tài khoản thành công!');
      
      // Auto redirect after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error: any) {
      console.error('OTP Verification failed:', error);
      const msg = error.response?.data?.message || 'Mã OTP không chính xác hoặc đã hết hạn!';
      setErrorMessage(msg);
      message.error(msg);
    } finally {
      setIsVerifying(false);
    }
  };

  if (status === 'success') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <Card className="max-w-[500px] w-full rounded-2xl shadow-xl border-none">
          <Result
            status="success"
            title="Xác thực thành công!"
            subTitle="Tài khoản của bạn đã được kích hoạt. Bạn sẽ được chuyển hướng đến trang đăng nhập trong giây lát."
            extra={[
              <Button 
                type="primary" 
                key="login" 
                size="large"
                className="rounded-lg h-12 px-8 font-bold"
                onClick={() => navigate('/login')}
              >
                Đăng nhập ngay
              </Button>
            ]}
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <Card className="max-w-[500px] w-full rounded-2xl shadow-xl border-none p-4 sm:p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <SafetyOutlined className="text-3xl text-orange-500" />
          </div>
          <Title level={2} className="!mb-2 !font-bold">Xác thực OTP</Title>
          <Paragraph className="text-slate-500">
            Vui lòng nhập mã OTP 6 chữ số đã được gửi đến email: <br />
            <Text strong className="text-slate-800">{emailParam || 'Email của bạn'}</Text>
          </Paragraph>
        </div>

        <Form layout="vertical" onFinish={onFinish} size="large">
          <Form.Item
            name="otp"
            rules={[
              { required: true, message: 'Vui lòng nhập mã OTP!' },
              { len: 6, message: 'Mã OTP phải có 6 chữ số!' }
            ]}
          >
            <Input
              prefix={<SafetyOutlined className="text-slate-400 mr-2" />}
              placeholder="Nhập 6 chữ số OTP"
              className="rounded-lg h-14 text-center text-2xl tracking-[10px] font-bold"
              maxLength={6}
              autoFocus
            />
          </Form.Item>

          <Form.Item className="mb-0">
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={isVerifying}
              className="h-12 font-bold rounded-lg shadow-lg shadow-orange-200 border-none"
            >
              Xác nhận mã OTP
            </Button>
          </Form.Item>
        </Form>

        <div className="mt-8 text-center">
          <Text type="secondary" className="text-sm">
            Không nhận được mã? <Button type="link" className="p-0 h-auto font-medium" onClick={() => message.info('Đã gửi lại mã OTP!')}>Gửi lại mã</Button>
          </Text>
          <div className="mt-4">
            <Button type="link" onClick={() => navigate('/register')} className="text-slate-500">
              Quay lại đăng ký
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default VerifyOtpPage;
