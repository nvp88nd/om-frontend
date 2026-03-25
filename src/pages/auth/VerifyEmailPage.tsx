import { authApi } from '@/services';
import { CheckCircleOutlined, CloseCircleOutlined, LoadingOutlined } from '@ant-design/icons';
import { Button, Card, Result, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');
  
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Đang xác thực email của bạn...');

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('error');
        setMessage('Mã xác thực không hợp lệ hoặc đã hết hạn.');
        return;
      }

      try {
        await authApi.verifyEmail(token);
        setStatus('success');
        setMessage('Chúc mừng! Email của bạn đã được xác thực thành công.');
        
        // Tự động chuyển hướng sau 3 giây
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } catch (error: any) {
        console.error('Verification failed:', error);
        setStatus('error');
        setMessage(error.message || 'Xác thực thất bại. Vui lòng thử lại sau hoặc liên hệ hỗ trợ.');
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <Card className="max-w-[500px] w-full rounded-2xl shadow-xl border-none overflow-hidden">
        {status === 'loading' && (
          <div className="py-12 text-center">
            <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
            <p className="mt-6 text-lg font-medium text-slate-600">{message}</p>
          </div>
        )}

        {status === 'success' && (
          <Result
            status="success"
            title="Xác thực thành công!"
            subTitle={message}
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
        )}

        {status === 'error' && (
          <Result
            status="error"
            title="Xác thực thất bại"
            subTitle={message}
            extra={[
              <Button 
                type="primary" 
                key="home" 
                size="large"
                className="rounded-lg h-12 px-8 font-bold"
                onClick={() => navigate('/')}
              >
                Về trang chủ
              </Button>,
              <Button 
                key="support" 
                size="large"
                className="rounded-lg h-12 px-8"
              >
                Liên hệ hỗ trợ
              </Button>
            ]}
          />
        )}
      </Card>
    </div>
  );
};

export default VerifyEmailPage;
