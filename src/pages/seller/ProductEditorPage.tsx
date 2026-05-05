import {
  ArrowLeftOutlined,
  PlusOutlined,
  SaveOutlined,
  DeleteOutlined,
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
  Upload,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productApi, uploadApi } from '@/services';
import type { Category, Product } from '@/interfaces/product.interface';
import type { UploadFile, UploadProps } from 'antd';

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
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [categoriesResp, productResp] = await Promise.all([
        productApi.getCategories(),
        isEdit && id ? productApi.getProductById(id) : Promise.resolve(null as Product | null),
      ]);

      setCategories(categoriesResp ?? []);

      if (productResp) {
        const normalizedVariants = (productResp.variants || []).map((variant) => ({
          id: variant.id,
          sku: variant.sku || '',
          price: Number(variant.price || 0),
          stock: Number(variant.stock || 0),
          attribute_value_ids: Array.isArray(variant.attribute_value_ids)
            ? variant.attribute_value_ids
            : [],
        }));

        form.setFieldsValue({
          name: productResp.name,
          slug: productResp.slug,
          category_id: productResp.category_id || productResp.category?.id,
          description: productResp.description,
          base_price: Number(productResp.base_price || 0),
          variants: normalizedVariants.length
            ? normalizedVariants
            : [{ sku: '', price: Number(productResp.base_price || 0), stock: 0, attribute_value_ids: [] }],
        });

        const initialFiles: UploadFile[] = (productResp.images || []).map((img, idx) => ({
          uid: `-${idx}`,
          name: `image-${idx}`,
          status: 'done',
          url: img.image_url,
        }));
        setFileList(initialFiles);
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

  const handleUpload: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };

  const onFinish = async (values: any) => {
    const slug = values.slug || toSlug(values.name);

    setIsSubmitting(true);
    try {
      const finalImages: { image_url: string; is_main: boolean }[] = [];

      for (let i = 0; i < fileList.length; i += 1) {
        const file = fileList[i];
        if (file.url) {
          finalImages.push({ image_url: file.url, is_main: i === 0 });
        } else if (file.originFileObj) {
          const res = await uploadApi.uploadImage(file.originFileObj);
          finalImages.push({ image_url: res.url, is_main: i === 0 });
        }
      }

      if (finalImages.length === 0) {
        message.warning('Vui lòng tải lên ít nhất 1 ảnh sản phẩm');
        setIsSubmitting(false);
        return;
      }

      const normalizedVariants = (values.variants || []).map((variant: any) => ({
        id: variant.id || undefined,
        sku: variant.sku || undefined,
        price: Number(variant.price || 0),
        stock: Number(variant.stock || 0),
        attribute_value_ids: Array.isArray(variant.attribute_value_ids) ? variant.attribute_value_ids : [],
      }));

      if (isEdit && id) {
        await productApi.updateProduct(id, {
          name: values.name,
          slug,
          category_id: values.category_id,
          description: values.description,
          base_price: Number(values.base_price || 0),
          variants: normalizedVariants,
          images: finalImages,
        });
        message.success('Cập nhật sản phẩm thành công');
      } else {
        await productApi.createProduct({
          name: values.name,
          slug,
          category_id: values.category_id,
          description: values.description,
          base_price: Number(values.base_price || 0),
          variants: normalizedVariants.length
            ? normalizedVariants
            : [
              {
                sku: undefined,
                price: Number(values.base_price || 0),
                stock: 0,
                attribute_value_ids: [],
              },
            ],
          images: finalImages,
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
                label="Giá bán gốc (VND)"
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
          </Row>
        </Card>

        <Card title={<span className="font-bold text-lg">Biến thể sản phẩm</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Form.List name="variants" initialValue={[{ sku: '', price: 0, stock: 0, attribute_value_ids: [] }]}
          >
            {(fields, { add, remove }) => (
              <Space direction="vertical" size={12} className="w-full">
                {fields.map((field) => (
                  <Card key={field.key} className="rounded-xl border border-slate-100">
                    <Row gutter={16} align="middle">
                      <Col span={6}>
                        <Form.Item name={[field.name, 'id']} hidden>
                          <Input />
                        </Form.Item>
                        <Form.Item label="SKU" name={[field.name, 'sku']}>
                          <Input placeholder="SKU-001" className="h-10 rounded-lg" />
                        </Form.Item>
                      </Col>
                      <Col span={8}>
                        <Form.Item
                          label="Giá bán"
                          name={[field.name, 'price']}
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
                          label="Tồn kho"
                          name={[field.name, 'stock']}
                          rules={[{ required: true, message: 'Vui lòng nhập tồn kho' }]}
                        >
                          <InputNumber className="w-full" min={0} />
                        </Form.Item>
                      </Col>
                      <Col span={2} className="flex justify-end">
                        <Button
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => remove(field.name)}
                          className="mt-7"
                        />
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({ sku: '', price: 0, stock: 0, attribute_value_ids: [] })}>
                  Thêm biến thể
                </Button>
              </Space>
            )}
          </Form.List>
        </Card>

        <Card title={<span className="font-bold text-lg">Ảnh sản phẩm</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
          <Upload
            listType="picture-card"
            fileList={fileList}
            onChange={handleUpload}
            beforeUpload={() => false}
          >
            {fileList.length >= 8 ? null : (
              <div>
                <PlusOutlined />
                <div style={{ marginTop: 8 }}>Tải lên</div>
              </div>
            )}
          </Upload>
          <Text type="secondary" className="text-xs mt-2 block">
            Lưu ý: Ảnh đầu tiên sẽ là ảnh đại diện của sản phẩm.
          </Text>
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