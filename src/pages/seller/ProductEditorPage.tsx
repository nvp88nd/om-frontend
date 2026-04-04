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
      message.error(error.message || 'Không thể tải dữ liệu sản phẩm');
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
      message.warning('Vui lòng nhập ít nhất 1 URL ảnh sản phẩm');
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
        message.success('Cập nhật sản phẩm thành công');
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
        message.success('Đã thêm sản phẩm mới');
      }

      navigate('/seller-center/products');
    } catch (error: any) {
      message.error(error.message || 'Không thể lưu sản phẩm');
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
              {isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
            </Title>
            <Text type="secondary">Cập nhật dữ liệu sản phẩm trực tiếp với API backend</Text>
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
          {isEdit ? 'Lưu thay đổi' : 'Đăng sản phẩm'}
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish} className="space-y-6">
        <Card title={<span className="font-bold text-lg">Thông tin cơ bản</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Form.Item
            label="Tên sản phẩm"
            name="name"
            rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm' }]}
          >
            <Input
              placeholder="Ví dụ: iPhone 15 Pro Max 256GB"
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
                label="Danh mục"
                name="category_id"
                rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}
              >
                <Select placeholder="Chọn danh mục" options={categoryOptions} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                className='hidden'
                label="Slug"
                name="slug"
                rules={[
                  { required: true, message: 'Vui lòng nhập slug' },
                  { pattern: /^[a-z0-9-]+$/, message: 'Slug chỉ gồm chữ thường, số và dấu gạch ngang' },
                ]}
              >
                <Input placeholder="iphone-15-pro-max-256gb" className="h-10 rounded-lg" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Mô tả sản phẩm" name="description">
            <TextArea rows={6} placeholder="Mô tả chi tiết về sản phẩm..." className="rounded-lg" />
          </Form.Item>
        </Card>

        <Card title={<span className="font-bold text-lg">Giá bán và tồn kho</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label="Giá bán (VND)"
                name="base_price"
                rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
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
                label="Số lượng kho"
                name="stock"
                rules={[{ required: !isEdit, message: 'Vui lòng nhập tồn kho' }]}
              >
                <InputNumber className="w-full" min={0} disabled={isEdit} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="SKU" name="sku" className='hidden'>
                <Input placeholder="SKU-001" className="h-10 rounded-lg" disabled={isEdit} />
              </Form.Item>
            </Col>
          </Row>

          {/* {isEdit && (
            <Text type="secondary" className="text-xs">
              Lưu ý: Phiên bản hiện tại chỉ cập nhật thông tin cơ bản, chưa hỗ trợ chỉnh sửa biến thể/ảnh qua endpoint update.
            </Text>
          )} */}
        </Card>

        <Card title={<span className="font-bold text-lg">Ảnh sản phẩm (URL)</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Form.List name="image_urls">
            {(fields, { add, remove }) => (
              <div className="space-y-3">
                {fields.map((field, index) => (
                  <Space key={field.key} className="w-full" align="start">
                    <Form.Item
                      {...field}
                      className="!mb-0 flex-1"
                      rules={[
                        { required: index === 0 && !isEdit, message: 'Vui lòng nhập URL ảnh chính' },
                        { type: 'url', message: 'URL ảnh không hợp lệ' },
                      ]}
                    >
                      <Input placeholder={index === 0 ? 'URL ảnh chính' : 'URL ảnh phụ'} />
                    </Form.Item>
                    <Button danger onClick={() => remove(field.name)}>Xóa</Button>
                  </Space>
                ))}
                <Button type="dashed" icon={<PlusOutlined />} onClick={() => add('')} block>
                  Thêm URL ảnh
                </Button>
              </div>
            )}
          </Form.List>
        </Card>

        <Divider dashed />

        <div className="flex justify-end gap-4 mt-8">
          <Button size="large" className="rounded-xl px-8" onClick={() => navigate('/seller-center/products')}>
            Hủy bỏ
          </Button>
          <Button type="primary" size="large" className="rounded-xl px-8 shadow-md" onClick={() => form.submit()} loading={isSubmitting}>
            {isEdit ? 'Lưu thay đổi' : 'Đăng sản phẩm'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default ProductEditorPage;