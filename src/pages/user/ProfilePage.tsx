import { Button, Form, Input, Typography, message, Row, Col, Avatar, Upload, Divider, Select, DatePicker } from 'antd';
import { UserOutlined, CameraOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import type { UpdateProfilePayload } from '@/interfaces';
import { userApi, uploadApi } from '@/services';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(undefined);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        full_name: user.full_name,
        email: user.email,
        phone_number: user.phone_number,
        gender: user.gender,
        date_of_birth: user.date_of_birth ? dayjs(user.date_of_birth) : undefined,
      });
      setAvatarPreview(user.avatar_url);
    }
  }, [user, form]);

  const handleAvatarChange = (info: any) => {
    const file = info.file;
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatarPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onFinish = async (values: any) => {
    setIsLoading(true);
    try {
      let avatarUrl = user?.avatar_url;
      if (selectedFile) {
        const res = await uploadApi.uploadImage(selectedFile);
        avatarUrl = res.url;
      }

      const payload: UpdateProfilePayload = {
        full_name: values.full_name,
        phone_number: values.phone_number,
        gender: values.gender,
        date_of_birth: values.date_of_birth ? values.date_of_birth.format('YYYY-MM-DD') : undefined,
        avatar_url: avatarUrl,
      };

      const updatedUser = await userApi.updateProfile(payload);
      updateUser(updatedUser);
      message.success('Cập nhật hồ sơ thành công!');
      setSelectedFile(null);
    } catch (error: any) {
      message.error(error.message || 'Cập nhật thất bại. Vui lòng thử lại sau!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <Title level={4} className="!mb-1">Hồ sơ của tôi</Title>
        <Text type="secondary">Quản lý thông tin hồ sơ để bảo mật tài khoản</Text>
      </div>

      <Divider className="my-6" />

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        requiredMark={false}
        size="large"
      >
        <Row gutter={48}>
          {/* Avatar Section */}
          <Col xs={24} md={8} className="order-first md:order-last mb-8 md:mb-0">
            <div className="flex flex-col items-center">
              <div className="relative group cursor-pointer">
                <Avatar 
                  size={150} 
                  src={avatarPreview} 
                  icon={<UserOutlined />} 
                  className="border-4 border-orange-50"
                />
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <CameraOutlined className="text-white text-3xl" />
                </div>
              </div>
              <div className="mt-4 text-center">
                <Upload 
                  showUploadList={false} 
                  beforeUpload={(file) => {
                    handleAvatarChange({ file });
                    return false;
                  }}
                >
                  <Button icon={<CameraOutlined />}>Thay đổi ảnh đại diện</Button>
                </Upload>
                <div className="mt-2">
                  <Text type="secondary" className="text-xs">
                    Dung lượng file tối đa 5 MB<br />
                    Định dạng: .JPEG, .PNG, .WEBP
                  </Text>
                </div>
              </div>
            </div>
          </Col>

          {/* Form Section */}
          <Col xs={24} md={16}>
            <Form.Item
              label={<span className="font-medium">Họ và tên</span>}
              name="full_name"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
            >
              <Input placeholder="Nhập họ tên của bạn" className="rounded-lg" />
            </Form.Item>

            <Form.Item
              label={<span className="font-medium">Email</span>}
              name="email"
            >
              <Input disabled prefix={<MailOutlined className="text-slate-400 mr-2" />} className="rounded-lg" />
            </Form.Item>

            <Form.Item
              label={<span className="font-medium">Số điện thoại</span>}
              name="phone_number"
            >
              <Input prefix={<PhoneOutlined className="text-slate-400 mr-2" />} placeholder="Chưa có số điện thoại" className="rounded-lg" />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label={<span className="font-medium">Giới tính</span>}
                  name="gender"
                >
                  <Select placeholder="Chọn giới tính" className="rounded-lg">
                    <Option value="MALE">Nam</Option>
                    <Option value="FEMALE">Nữ</Option>
                    <Option value="OTHER">Khác</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label={<span className="font-medium">Ngày sinh</span>}
                  name="date_of_birth"
                >
                  <DatePicker 
                    className="w-full rounded-lg" 
                    placeholder="Chọn ngày sinh"
                    format="DD/MM/YYYY"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item className="mt-8">
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={isLoading}
                className="px-12 h-12 font-bold rounded-lg shadow-lg shadow-orange-200 border-none"
              >
                Lưu thay đổi
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default ProfilePage;
