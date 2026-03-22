import { Button, Form, Input, Typography, message, Card } from 'antd';
import { LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const { Title, Paragraph } = Typography;

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const onFinish = async (values: any) => {
    if (values.password !== values.confirmPassword) {
      message.error('Mật khẩu nhập lại không khớp!');
      return;
    }

    setIsLoading(true);
    try {
      // Giả lập gọi API đặt lại mật khẩu
      console.log('Reset password with:', values.password);
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      message.success('Mật khẩu của bạn đã được cập nhật thành công!');
      navigate('/login');
    } catch (error: any) {
      message.error(error.message || 'Có lỗi xảy ra. Vui lòng thử lại sau!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-[500px] mx-auto py-12 lg:py-20">
      <div className="text-center mb-8">
        <Title level={2} className="!mb-2 !font-bold">Đặt lại mật khẩu</Title>
        <Paragraph type="secondary">
          Vui lòng tạo mật khẩu mới mạnh mẽ và khó đoán.
        </Paragraph>
      </div>

      <Card className="rounded-2xl shadow-sm border-slate-200 p-4 sm:p-6">
        <Form
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          size="large"
        >
          <Form.Item
            label={<span className="font-medium text-slate-700">Mật khẩu mới</span>}
            name="password"
            rules={[
              { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
              { min: 6, message: 'Mật khẩu phải từ 6 ký tự trở lên!' }
            ]}
          >
            <Input.Password 
              prefix={<LockOutlined className="text-slate-400 mr-2" />} 
              placeholder="••••••••" 
              className="rounded-lg h-12"
              iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item
            label={<span className="font-medium text-slate-700">Nhập lại mật khẩu</span>}
            name="confirmPassword"
            rules={[
              { required: true, message: 'Vui lòng nhập lại mật khẩu!' },
            ]}
          >
            <Input.Password 
              prefix={<LockOutlined className="text-slate-400 mr-2" />} 
              placeholder="••••••••" 
              className="rounded-lg h-12"
              iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item className="mt-8 mb-0">
            <Button 
              type="primary" 
              htmlType="submit" 
              block 
              loading={isLoading}
              className="h-12 font-bold text-base rounded-lg shadow-lg shadow-orange-200 border-none"
            >
              Cập nhật mật khẩu
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default ResetPasswordPage;
