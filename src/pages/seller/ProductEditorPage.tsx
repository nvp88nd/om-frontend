import {
  ArrowLeftOutlined,
  PlusOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Typography,
  message,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productApi } from '@/services';
import type { Category, Product } from '@/interfaces/product.interface';

const { Title, Text } = Typography;
const { TextArea } = Input;

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const ProductEditorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const isEdit = !!id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [categoriesResp, productResp] = await Promise.all([
        productApi.getCategories(),
        isEdit && id ? productApi.getProductById(id) : Promise.resolve(null as Product | null),
      ]);

      setCategories(categoriesResp ?? []);

      if (productResp) {
        form.setFieldsValue({
          name: productResp.name,
          slug: productResp.slug,
          category_id: productResp.category_id || productResp.category?.id,
          description: productResp.description,
          base_price: Number(productResp.base_price || 0),
          stock: Number(productResp.variants?.[0]?.stock || 0),
          sku: productResp.variants?.[0]?.sku || '',
          image_urls: (productResp.images || []).map((image) => image.image_url),
        });
      } else {
        form.setFieldsValue({
          image_urls: [''],
        });
      }
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i d? li?u s?n ph?m');
    } finally {
      setIsLoading(false);
    }
  }, [form, id, isEdit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ label: category.name, value: category.id })),
    [categories],
  );

  const onFinish = async (values: any) => {
    const slug = values.slug || toSlug(values.name);
    const validImageUrls = (values.image_urls || []).map((item: string) => item?.trim()).filter(Boolean);

    if (!isEdit && validImageUrls.length === 0) {
      message.warning('Vui l�ng nh?p �t nh?t 1 URL ?nh s?n ph?m');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && id) {
        await productApi.updateProduct(id, {
          name: values.name,
          slug,
          category_id: values.category_id,
          description: values.description,
          base_price: Number(values.base_price || 0),
        });
        message.success('C?p nh?t s?n ph?m th�nh c�ng');
      } else {
        await productApi.createProduct({
          name: values.name,
          slug,
          category_id: values.category_id,
          description: values.description,
          base_price: Number(values.base_price || 0),
          variants: [
            {
              sku: values.sku || undefined,
              price: Number(values.base_price || 0),
              stock: Number(values.stock || 0),
              attribute_value_ids: [],
            },
          ],
          images: validImageUrls.map((url: string, index: number) => ({
            image_url: url,
            is_main: index === 0,
          })),
        });
        message.success('�� th�m s?n ph?m m?i');
      }

      navigate('/seller-center/products');
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? luu s?n ph?m');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto pb-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Space size="large">
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/seller-center/products')}
            className="rounded-full flex items-center justify-center h-10 w-10 border-none shadow-sm"
          />
          <div>
            <Title level={2} className="!m-0 font-black">
              {isEdit ? 'Ch?nh s?a s?n ph?m' : 'Th�m s?n ph?m m?i'}
            </Title>
            <Text type="secondary">C?p nh?t d? li?u s?n ph?m tr?c ti?p v?i API backend</Text>
          </div>
        </Space>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          size="large"
          className="rounded-xl font-bold px-8 shadow-md"
          onClick={() => form.submit()}
          loading={isSubmitting}
        >
          {isEdit ? 'Luu thay d?i' : '�ang s?n ph?m'}
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish} className="space-y-6">
        <Card title={<span className="font-bold text-lg">Th�ng tin co b?n</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Form.Item
            label="T�n s?n ph?m"
            name="name"
            rules={[{ required: true, message: 'Vui l�ng nh?p t�n s?n ph?m' }]}
          >
            <Input
              placeholder="V� d?: iPhone 15 Pro Max 256GB"
              className="h-10 rounded-lg"
              onBlur={(event) => {
                const currentSlug = form.getFieldValue('slug');
                if (!currentSlug) {
                  form.setFieldValue('slug', toSlug(event.target.value));
                }
              }}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Danh m?c"
                name="category_id"
                rules={[{ required: true, message: 'Vui l�ng ch?n danh m?c' }]}
              >
                <Select placeholder="Ch?n danh m?c" options={categoryOptions} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Slug"
                name="slug"
                rules={[
                  { required: true, message: 'Vui l�ng nh?p slug' },
                  { pattern: /^[a-z0-9-]+$/, message: 'Slug ch? g?m ch? th??ng, s? v� ??u g?ch ngang' },
                ]}
              >
                <Input placeholder="iphone-15-pro-max-256gb" className="h-10 rounded-lg" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="M� t? s?n ph?m" name="description">
            <TextArea rows={6} placeholder="M� t? chi ti?t v? s?n ph?m..." className="rounded-lg" />
          </Form.Item>
        </Card>

        <Card title={<span className="font-bold text-lg">Gi� b�n v� t?n kho</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Gi� b�n (VND)"
                name="base_price"
                rules={[{ required: true, message: 'Vui l�ng nh?p gi�' }]}
              >
                <InputNumber<number>
                  className="w-full"
                  min={0}
                  formatter={(value) => `${value ?? 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number((value || '').replace(/,/g, '')) || 0}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label="S? l??ng kho"
                name="stock"
                rules={[{ required: !isEdit, message: 'Vui l�ng nh?p t?n kho' }]}
              >
                <InputNumber className="w-full" min={0} disabled={isEdit} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="SKU" name="sku">
                <Input placeholder="SKU-001" className="h-10 rounded-lg" disabled={isEdit} />
              </Form.Item>
            </Col>
          </Row>

          {isEdit && (
            <Text type="secondary" className="text-xs">
              Luu �: Phi�n b?n hi?n t?i ch? c?p nh?t th�ng tin co b?n, chua h? tr? ch?nh s?a bi?n th?/?nh qua endpoint update.
            </Text>
          )}
        </Card>

        <Card title={<span className="font-bold text-lg">?nh s?n ph?m (URL)</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Form.List name="image_urls">
            {(fields, { add, remove }) => (
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <Space key={field.key} className="w-full" align="start">
                    <Form.Item
                      {...field}
                      className="!mb-0 flex-1"
                      rules={[
                        { required: index === 0 && !isEdit, message: 'Vui l�ng nh?p URL ?nh ch�nh' },
                        { type: 'url', message: 'URL ?nh kh�ng h?p l?' },
                      ]}
                    >
                      <Input placeholder={index === 0 ? 'URL ?nh ch�nh' : 'URL ?nh ph?'} />
                    </Form.Item>
                    <Button danger onClick={() => remove(field.name)}>X�a</Button>
                  </Space>
                ))}
                <Button type="dashed" icon={<PlusOutlined />} onClick={() => add('')} block>
                  Th�m URL ?nh
                </Button>
              </div>
            )}
          </Form.List>
        </Card>

        <Divider dashed />

        <div className="flex justify-end gap-4 mt-8">
          <Button size="large" className="rounded-xl px-8" onClick={() => navigate('/seller-center/products')}>
            H?y b?
          </Button>
          <Button type="primary" size="large" className="rounded-xl px-8 shadow-md" onClick={() => form.submit()} loading={isSubmitting}>
            {isEdit ? 'Luu thay d?i' : '�ang s?n ph?m'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default ProductEditorPage;

