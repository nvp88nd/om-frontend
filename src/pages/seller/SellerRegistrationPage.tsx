import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  ShopOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Steps, Typography, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { shopApi } from '@/services';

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

  const steps = useMemo(
    () => [
      { title: 'Thông tin Shop', icon: <ShopOutlined /> },
      { title: 'Xác thực', icon: <UserOutlined /> },
      { title: 'Điều khoản', icon: <FileTextOutlined /> },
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

  const shopFormKeys = ['name', 'slug', 'address', 'description', 'logo_url', 'tax_code', 'extra_note'];

  const handleNext = async () => {
    if (current === 0) {
      try {
        await form.validateFields(['name', 'slug', 'address', 'description', 'logo_url']);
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
          tax_code: values.tax_code || undefined,
          extra_note: values.extra_note || undefined,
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
          <Form.Item
            className='hidden'
            label="Slug"
            name="slug"
            rules={[
              { required: true, message: 'Vui lòng nhập slug' },
              { pattern: /^[a-z0-9-]+$/, message: 'Slug chỉ gồm chữ thường, số và dấu gạch ngang' },
            ]}
          >
            <Input placeholder="tech-world-official" className="h-11 rounded-lg" />
          </Form.Item>
          <Form.Item label="Địa chỉ lấy hàng" name="address" rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}>
            <Input.TextArea rows={3} placeholder="Số nhà, đường, phường/xã..." className="rounded-lg" />
          </Form.Item>
          <Form.Item label="Mô tả shop" name="description">
            <Input.TextArea rows={3} placeholder="Giới thiệu ngắn về shop" className="rounded-lg" />
          </Form.Item>
          <Form.Item label="Logo URL" name="logo_url" rules={[{ type: 'url', message: 'URL logo không hợp lệ' }]}>
            <Input placeholder="https://..." className="h-11 rounded-lg" />
          </Form.Item>
        </div>
      );
    }

    if (current === 1) {
      return (
        <div className="space-y-4">
          {/* <Alert
            type="info"
            showIcon
            message="Bước xác thực đang dùng biểu mẫu tối giản. Tài liệu KYC nâng cao sẽ bổ sung khi backend hỗ trợ upload."
          /> */}
          <Form.Item label="Mã số thuế (tùy chọn)" name="tax_code">
            <Input placeholder="Nhập mã số thuế nếu có" className="h-11 rounded-lg" />
          </Form.Item>
          <Form.Item label="Thông tin bổ sung" name="extra_note">
            <Input.TextArea rows={4} placeholder="Mô tả thêm về nguồn hàng/chính sách vận hành" className="rounded-lg" />
          </Form.Item>
        </div>
      );
    }

    if (current === 2) {
      return (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 h-64 overflow-y-auto text-sm text-slate-600 space-y-2">
          <Title level={5}>Điều khoản sử dụng cho Người bán</Title>
          <p>1. Người bán cam kết cung cấp hàng hóa đúng mô tả và tuân thủ pháp luật hiện hành.</p>
          <p>2. Nền tảng có quyền tạm khóa shop khi phát hiện dấu hiệu gian lận hoặc vi phạm chính sách.</p>
          <p>3. Dữ liệu đơn hàng và doanh thu sẽ được đối soát theo chính sách hệ thống.</p>
          <p>4. Bằng việc tiếp tục, bạn xác nhận đã đọc và đồng ý toàn bộ điều khoản.</p>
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
          <Form form={form} layout="vertical" preserve initialValues={{ slug: '' }}>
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