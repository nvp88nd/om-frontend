import { Button, Form, Input, Typography, message, Card } from 'antd';
import { MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

const { Title, Text, Paragraph } = Typography;

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const onFinish = async (values: any) => {
    setIsLoading(true);
    try {
      // Giả lập gọi API quên mật khẩu
      console.log('Forgot password for:', values.email);
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setIsSent(true);
      message.success('Yêu cầu khôi phục mật khẩu đã được gửi!');
    } catch (error: any) {
      message.error(error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-[500px] mx-auto py-12 lg:py-20">
      <div className="text-center mb-8">
        <Title level={2} className="!mb-2 !font-bold">Quên mật khẩu?</Title>
        <Paragraph type="secondary">
          Đừng lo lắng, chúng tôi sẽ gửi hướng dẫn khôi phục mật khẩu cho bạn.
        </Paragraph>
      </div>

      <Card className="rounded-2xl shadow-sm border-slate-200 p-4 sm:p-6">
        {!isSent ? (
          <Form
            layout="vertical"
            onFinish={onFinish}
            requiredMark={false}
            size="large"
          >
            <Form.Item
              label={<span className="font-medium text-slate-700">Email khôi phục</span>}
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input 
                prefix={<MailOutlined className="text-slate-400 mr-2" />} 
                placeholder="example@email.com" 
                className="rounded-lg h-12"
              />
            </Form.Item>

            <Form.Item className="mt-8 mb-4">
              <Button 
                type="primary" 
                htmlType="submit" 
                block 
                loading={isLoading}
                className="h-12 font-bold text-base rounded-lg shadow-lg shadow-orange-200 border-none"
              >
                Gửi mã xác nhận
              </Button>
            </Form.Item>

            <div className="text-center">
              <Link to="/login" className="flex items-center justify-center gap-2 text-slate-500 hover:text-primary transition-colors">
                <ArrowLeftOutlined />
                <span>Quay lại đăng nhập</span>
              </Link>
            </div>
          </Form>
        ) : (
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <MailOutlined className="text-3xl text-green-500" />
            </div>
            <Title level={4}>Kiểm tra email của bạn</Title>
            <Paragraph className="text-slate-600 mb-8">
              Chúng tôi đã gửi hướng dẫn khôi phục mật khẩu đến email của bạn. Vui lòng kiểm tra cả thư rác nếu không thấy.
            </Paragraph>
            <Button 
              type="primary" 
              block 
              className="h-12 font-bold rounded-lg mb-4"
              onClick={() => navigate('/login')}
            >
              Đăng nhập ngay
            </Button>
            <Button 
              type="link" 
              onClick={() => setIsSent(false)}
              className="text-slate-500"
            >
              Chưa nhận được email? Thử lại
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;
