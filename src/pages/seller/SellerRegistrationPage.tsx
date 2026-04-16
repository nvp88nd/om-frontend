import {
  ArrowLeftOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import { Alert, Button, Card, Checkbox, Form, Input, Steps, Typography, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { shopApi } from '@/services';
import { readAdminSystemSettings } from '@/utils/siteSettings';

const { Title, Text } = Typography;

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const SellerRegistrationPage = () => {
  const [current, setCurrent] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [hasShop, setHasShop] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const systemSettings = useMemo(() => readAdminSystemSettings(), []);
  const registrationDisabled = !systemSettings.allowSellerRegistration;

  const steps = useMemo(
    () => [
      { title: 'Thông tin cơ bản', icon: <ShopOutlined /> },
      { title: 'Hồ sơ cửa hàng', icon: <InfoCircleOutlined /> },
      { title: 'Xem lại & cam kết', icon: <FileTextOutlined /> },
      { title: 'Hoàn tất', icon: <CheckCircleOutlined /> },
    ],
    [],
  );

  useEffect(() => {
    const checkExistingShop = async () => {
      setIsChecking(true);
      try {
        await shopApi.getMyShop();
        setHasShop(true);
      } catch {
        setHasShop(false);
      } finally {
        setIsChecking(false);
      }
    };

    checkExistingShop();
  }, []);

  const shopFormKeys = ['name', 'slug', 'address', 'description', 'logo_url', 'agree_terms'];

  const handleNext = async () => {
    if (current === 0) {
      try {
        await form.validateFields(['name', 'slug', 'address']);
      } catch {
        return;
      }
    }

    if (current === 1) {
      try {
        await form.validateFields(['description', 'logo_url']);
      } catch {
        return;
      }
    }

    if (current === 2) {
      try {
        const values = await form.validateFields(shopFormKeys);
        const payload = {
          name: values.name,
          slug: values.slug,
          address: values.address,
          description: values.description,
          logo_url: values.logo_url || undefined,
        };

        if (!payload.name || !payload.slug || !payload.address) {
          message.error('Thiếu dữ liệu bắt buộc, vui lòng kiểm tra lại');
          return;
        }

        setIsSubmitting(true);
        await shopApi.createShop(payload);

        message.success('Gửi hồ sơ mở shop thành công');
        setCurrent(3);
      } catch (error: any) {
        if (!error?.errorFields) {
          message.error(error.message || 'Không thể đăng ký mở shop');
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setCurrent((prev) => prev + 1);
  };

  const handlePrev = () => setCurrent((prev) => Math.max(prev - 1, 0));

  const renderContent = () => {
    if (current === 0) {
      return (
        <div className="space-y-4">
          <Form.Item label="Tên gian hàng" name="name" rules={[{ required: true, message: 'Vui lòng nhập tên shop' }]}>
            <Input
              placeholder="Ví dụ: Tech World Official"
              className="h-11 rounded-lg"
              onBlur={(event) => {
                const slugValue = form.getFieldValue('slug');
                if (!slugValue) {
                  form.setFieldValue('slug', toSlug(event.target.value));
                }
              }}
            />
          </Form.Item>
          <Form.Item label="Địa chỉ lấy hàng" name="address" rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}>
            <Input.TextArea rows={3} placeholder="Số nhà, đường, phường/xã..." className="rounded-lg" />
          </Form.Item>
          <Form.Item
            label="Slug cửa hàng"
            name="slug"
            extra="Slug dùng trong đường dẫn nội bộ, chỉ gồm chữ thường, số và dấu gạch ngang."
            rules={[
              { required: true, message: 'Vui lòng nhập slug' },
              { pattern: /^[a-z0-9-]+$/, message: 'Slug chỉ gồm chữ thường, số và dấu gạch ngang' },
            ]}
          >
            <Input placeholder="tech-world-official" className="h-11 rounded-lg" />
          </Form.Item>
        </div>
      );
    }

    if (current === 1) {
      return (
        <div className="space-y-4">
          <Alert
            type="info"
            showIcon
            message="Hồ sơ hiện tại chỉ cần mô tả cửa hàng và logo. Các giấy tờ xác minh nâng cao sẽ được bổ sung khi hệ thống hỗ trợ."
          />
          <Form.Item
            label="Mô tả cửa hàng"
            name="description"
            rules={[{ required: true, message: 'Vui lòng mô tả ngắn về cửa hàng' }]}
          >
            <Input.TextArea rows={4} placeholder="Giới thiệu ngắn về ngành hàng, phong cách phục vụ, thế mạnh..." className="rounded-lg" />
          </Form.Item>
          <Form.Item label="Logo cửa hàng" name="logo_url" rules={[{ type: 'url', message: 'URL logo không hợp lệ' }]}>
            <Input placeholder="https://..." className="h-11 rounded-lg" />
          </Form.Item>
        </div>
      );
    }

    if (current === 2) {
      return (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
            <Title level={5} className="!mb-0">Xem lại hồ sơ đăng ký</Title>
            <div className="grid gap-4 md:grid-cols-2 text-sm">
              <div>
                <Text type="secondary">Tên gian hàng</Text>
                <div className="font-medium text-slate-900">{form.getFieldValue('name') || 'Chưa nhập'}</div>
              </div>
              <div>
                <Text type="secondary">Slug</Text>
                <div className="font-medium text-slate-900">{form.getFieldValue('slug') || 'Chưa nhập'}</div>
              </div>
              <div className="md:col-span-2">
                <Text type="secondary">Địa chỉ lấy hàng</Text>
                <div className="font-medium text-slate-900">{form.getFieldValue('address') || 'Chưa nhập'}</div>
              </div>
              <div className="md:col-span-2">
                <Text type="secondary">Mô tả cửa hàng</Text>
                <div className="font-medium text-slate-900 whitespace-pre-wrap">{form.getFieldValue('description') || 'Chưa nhập'}</div>
              </div>
              <div className="md:col-span-2">
                <Text type="secondary">Logo URL</Text>
                <div className="font-medium text-slate-900 break-all">{form.getFieldValue('logo_url') || 'Không có'}</div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 space-y-3 text-sm text-amber-900">
            <Title level={5} className="!mb-0 !text-amber-950">Điều khoản sử dụng cho Người bán</Title>
            <p className="!mb-0">1. Người bán cam kết cung cấp hàng hóa đúng mô tả và tuân thủ pháp luật hiện hành.</p>
            <p className="!mb-0">2. Nền tảng có quyền tạm khóa shop khi phát hiện dấu hiệu gian lận hoặc vi phạm chính sách.</p>
            <p className="!mb-0">3. Dữ liệu đơn hàng và doanh thu sẽ được đối soát theo chính sách hệ thống.</p>
            <p className="!mb-0">4. Bằng việc tiếp tục, bạn xác nhận đã đọc và đồng ý toàn bộ điều khoản.</p>
          </div>

          <Form.Item
            name="agree_terms"
            valuePropName="checked"
            rules={[{ validator: (_, value) => (value ? Promise.resolve() : Promise.reject(new Error('Bạn cần đồng ý với điều khoản để tiếp tục'))) }]}
          >
            <Checkbox>Tôi đồng ý với điều khoản mở shop và chính sách vận hành của hệ thống</Checkbox>
          </Form.Item>
        </div>
      );
    }

    return (
      <div className="text-center py-10">
        <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircleOutlined className="text-4xl" />
        </div>
        <Title level={3}>Đăng ký thành công</Title>
        <Text type="secondary" className="block mb-8">
          Hồ sơ của bạn đã được gửi để kiểm duyệt. Bạn có thể theo dõi trạng thái tại kênh người bán.
        </Text>
        <Button
          type="primary"
          size="large"
          className="rounded-xl px-10 shadow-md"
          onClick={() => navigate('/seller-center/dashboard')}
        >
          Vào Kênh người bán
        </Button>
      </div>
    );
  };

  if (isChecking) {
    return (
      <div className="max-w-[800px] mx-auto py-10">
        <Card loading />
      </div>
    );
  }

  if (hasShop) {
    return (
      <div className="max-w-[800px] mx-auto py-10 space-y-6">
        <Alert
          type="success"
          showIcon
          message="Tài khoản của bạn đã có shop."
          description="Bạn có thể truy cập trực tiếp kênh người bán để quản lý sản phẩm và đơn hàng."
        />
        <Button type="primary" onClick={() => navigate('/seller-center/dashboard')}>
          Vào Kênh người bán
        </Button>
      </div>
    );
  }

  if (registrationDisabled) {
    return (
      <div className="max-w-[800px] mx-auto py-10">
        <Alert
          type="warning"
          showIcon
          message="Đăng ký người bán đang tạm đóng"
          description="Quản trị viên hiện đang tắt tính năng đăng ký người bán. Bạn có thể quay lại sau hoặc liên hệ hỗ trợ để được hướng dẫn."
        />
        <div className="mt-6 flex gap-3">
          <Button type="primary" onClick={() => navigate('/')}>Về trang chủ</Button>
          <Button onClick={() => navigate(-1)}>Quay lại</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[800px] mx-auto py-10">
      <div className="mb-8 flex items-center gap-4">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} className="rounded-full border-none shadow-sm" />
        <Title level={2} className="!m-0 font-black">Trở thành Người bán tại OpenMarket</Title>
      </div>

      <Card className="rounded-3xl border-none shadow-xl overflow-hidden p-0">
        <div className="bg-primary/5 p-8 border-b border-primary/10">
          <Steps current={current} items={steps} responsive={false} />
        </div>

        <div className="p-8 sm:p-12">
          <Form form={form} layout="vertical" preserve initialValues={{ slug: '', agree_terms: false }}>
            {renderContent()}

            {current < 3 && (
              <div className="mt-12 flex justify-between items-center pt-8 border-t border-slate-100">
                <Button disabled={current === 0} onClick={handlePrev} size="large" className="rounded-xl px-8 border-slate-200">
                  Quay lại
                </Button>
                <Button type="primary" onClick={handleNext} size="large" className="rounded-xl px-10 shadow-md" loading={isSubmitting}>
                  {current === 2 ? 'Đồng ý & Đăng ký' : 'Tiếp tục'}
                </Button>
              </div>
            )}
          </Form>
        </div>
      </Card>
    </div>
  );
};

export default SellerRegistrationPage;