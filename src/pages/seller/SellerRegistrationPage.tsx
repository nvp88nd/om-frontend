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
      { title: 'Th�ng tin Shop', icon: <ShopOutlined /> },
      { title: 'X�c th?c', icon: <UserOutlined /> },
      { title: '�i?u kho?n', icon: <FileTextOutlined /> },
      { title: 'Ho�n t?t', icon: <CheckCircleOutlined /> },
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
        const values = await form.validateFields();
        setIsSubmitting(true);
        await shopApi.createShop({
          name: values.name,
          slug: values.slug,
          address: values.address,
          description: values.description,
          logo_url: values.logo_url || undefined,
        });

        message.success('G?i h? so m? shop th�nh c�ng');
        setCurrent(3);
      } catch (error: any) {
        if (!error?.errorFields) {
          message.error(error.message || 'Kh�ng th? dang k� m? shop');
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
          <Form.Item label="T�n gian h�ng" name="name" rules={[{ required: true, message: 'Vui l�ng nh?p t�n shop' }]}>
            <Input
              placeholder="V� d?: Tech World Official"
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
            label="Slug"
            name="slug"
            rules={[
              { required: true, message: 'Vui l�ng nh?p slug' },
              { pattern: /^[a-z0-9-]+$/, message: 'Slug ch? g?m ch? th??ng, s? v� ??u g?ch ngang' },
            ]}
          >
            <Input placeholder="tech-world-official" className="h-11 rounded-lg" />
          </Form.Item>
          <Form.Item label="�?a ch? l?y h�ng" name="address" rules={[{ required: true, message: 'Vui l�ng nh?p ??a ch?' }]}>
            <Input.TextArea rows={3} placeholder="S? nh�, ???ng, phu?ng/x�..." className="rounded-lg" />
          </Form.Item>
          <Form.Item label="M� t? shop" name="description">
            <Input.TextArea rows={3} placeholder="Gi?i thi?u ng?n v? shop" className="rounded-lg" />
          </Form.Item>
          <Form.Item label="Logo URL" name="logo_url" rules={[{ type: 'url', message: 'URL logo kh�ng h?p l?' }]}>
            <Input placeholder="https://..." className="h-11 rounded-lg" />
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
            message="Bu?c x�c th?c dang d�ng bi?u m?u t?i gi?n. T�i li?u KYC n�ng cao s? b? sung khi backend h? tr? upload."
          />
          <Form.Item label="M� s? thu? (t�y ch?n)" name="tax_code">
            <Input placeholder="Nh?p m� s? thu? n?u c�" className="h-11 rounded-lg" />
          </Form.Item>
          <Form.Item label="Th�ng tin b? sung" name="extra_note">
            <Input.TextArea rows={4} placeholder="M� t? th�m v? ngu?n h�ng/ch�nh s�ch v?n h�nh" className="rounded-lg" />
          </Form.Item>
        </div>
      );
    }

    if (current === 2) {
      return (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 h-64 overflow-y-auto text-sm text-slate-600 space-y-2">
          <Title level={5}>�i?u kho?n s? d?ng cho Ng??i b�n</Title>
          <p>1. Ng??i b�n cam k?t cung c?p h�ng h�a d�ng m� t? v� tu�n th? ph�p lu?t hi?n h�nh.</p>
          <p>2. N?n t?ng c� quy?n t?m kh�a shop khi ph�t hi?n ??u hi?u gian l?n ho?c vi ph?m ch�nh s�ch.</p>
          <p>3. D? li?u don h�ng v� doanh thu s? ???c d?i so�t theo ch�nh s�ch h? th?ng.</p>
          <p>4. B?ng vi?c ti?p t?c, b?n x�c nh?n d� ??c v� d?ng � to�n b? ?i?u kho?n.</p>
        </div>
      );
    }

    return (
      <div className="text-center py-10">
        <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircleOutlined className="text-4xl" />
        </div>
        <Title level={3}>�ang k� th�nh c�ng</Title>
        <Text type="secondary" className="block mb-8">
          H? so c?a b?n d� ???c g?i d? ki?m duy?t. B?n c� th? theo d�i tr?ng th�i t?i k�nh ng??i b�n.
        </Text>
        <Button
          type="primary"
          size="large"
          className="rounded-xl px-10 shadow-md"
          onClick={() => navigate('/seller-center/dashboard')}
        >
          V�o K�nh ng??i b�n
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
          message="T�i kho?n c?a b?n d� c� shop."
          description="B?n c� th? truy c?p tr?c ti?p k�nh ng??i b�n d? qu?n l� s?n ph?m v� don h�ng."
        />
        <Button type="primary" onClick={() => navigate('/seller-center/dashboard')}>
          V�o K�nh ng??i b�n
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-[800px] mx-auto py-10">
      <div className="mb-8 flex items-center gap-4">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} className="rounded-full border-none shadow-sm" />
        <Title level={2} className="!m-0 font-black">Tr? th�nh Ng??i b�n t?i OpenMarket</Title>
      </div>

      <Card className="rounded-3xl border-none shadow-xl overflow-hidden p-0">
        <div className="bg-primary/5 p-8 border-b border-primary/10">
          <Steps current={current} items={steps} responsive={false} />
        </div>

        <div className="p-8 sm:p-12">
          <Form form={form} layout="vertical" initialValues={{ slug: '' }}>
            {renderContent()}

            {current < 3 && (
              <div className="mt-12 flex justify-between items-center pt-8 border-t border-slate-100">
                <Button disabled={current === 0} onClick={handlePrev} size="large" className="rounded-xl px-8 border-slate-200">
                  Quay l?i
                </Button>
                <Button type="primary" onClick={handleNext} size="large" className="rounded-xl px-10 shadow-md" loading={isSubmitting}>
                  {current === 2 ? '�?ng � & �ang k�' : 'Ti?p t?c'}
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

