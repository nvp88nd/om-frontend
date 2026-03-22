import { Button, Form, Input, Typography, message, Divider } from 'antd';
import { LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import { useState } from 'react';

const { Title, Text } = Typography;

const ChangePasswordPage = () => {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);

  const onFinish = async (values: any) => {
    if (values.newPassword !== values.confirmPassword) {
      message.error('Mật khẩu nhập lại không khớp!');
      return;
    }

    setIsLoading(true);
    try {
      // Giả lập gọi API đổi mật khẩu
      console.log('Changing password...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      message.success('Đổi mật khẩu thành công!');
      form.resetFields();
    } catch (error: any) {
      message.error(error.message || 'Đổi mật khẩu thất bại. Vui lòng thử lại sau!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-[500px]">
      <div className="mb-8">
        <Title level={4} className="!mb-1">Đổi mật khẩu</Title>
        <Text type="secondary">Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác</Text>
      </div>

      <Divider className="my-6" />

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        size="large"
      >
        <Form.Item
          label={<span className="font-medium">Mật khẩu hiện tại</span>}
          name="currentPassword"
          rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại!' }]}
        >
          <Input.Password 
            prefix={<LockOutlined className="text-slate-400 mr-2" />} 
            placeholder="••••••••" 
            className="rounded-lg"
            iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
          />
        </Form.Item>

        <Form.Item
          label={<span className="font-medium">Mật khẩu mới</span>}
          name="newPassword"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu mới!' },
            { min: 6, message: 'Mật khẩu phải từ 6 ký tự trở lên!' }
          ]}
        >
          <Input.Password 
            prefix={<LockOutlined className="text-slate-400 mr-2" />} 
            placeholder="••••••••" 
            className="rounded-lg"
            iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
          />
        </Form.Item>

        <Form.Item
          label={<span className="font-medium">Xác nhận mật khẩu mới</span>}
          name="confirmPassword"
          rules={[{ required: true, message: 'Vui lòng xác nhận mật khẩu mới!' }]}
        >
          <Input.Password 
            prefix={<LockOutlined className="text-slate-400 mr-2" />} 
            placeholder="••••••••" 
            className="rounded-lg"
            iconRender={(visible) => (visible ? <EyeTwoTone twoToneColor="#fb923c" /> : <EyeInvisibleOutlined />)}
          />
        </Form.Item>

        <Form.Item className="mt-8">
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={isLoading}
            className="px-12 h-12 font-bold rounded-lg shadow-lg shadow-orange-200 border-none"
          >
            Xác nhận
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default ChangePasswordPage;
