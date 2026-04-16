import { Button, Card, Form, Input, Modal, Popconfirm, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, FolderOpenOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { productApi } from '@/services';
import type { Category } from '@/interfaces/product.interface';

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

const CategoryManagementPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productCountMap, setProductCountMap] = useState<Record<string, number>>({});
  const [form] = Form.useForm();

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await productApi.getCategories();
      setCategories(data ?? []);

      const products = await productApi.getProducts({ page: 1, limit: 200 });
      const nextMap: Record<string, number> = {};
      for (const product of products.items || []) {
        const categoryId = product.category_id || product.category?.id;
        if (!categoryId) continue;
        nextMap[categoryId] = (nextMap[categoryId] || 0) + 1;
      }
      setProductCountMap(nextMap);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh mục');
      setCategories([]);
      setProductCountMap({});
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openCreateModal = () => {
    setEditingCategory(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    form.setFieldsValue({ name: category.name, slug: category.slug });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        name: values.name,
        slug: values.slug || toSlug(values.name),
      };

      setIsSubmitting(true);
      if (editingCategory) {
        await productApi.updateCategory(editingCategory.id, payload);
        message.success('Cập nhật danh mục thành công');
      } else {
        await productApi.createCategory(payload);
        message.success('Tạo danh mục thành công');
      }

      setIsModalOpen(false);
      form.resetFields();
      await fetchCategories();
    } catch (error: any) {
      if (error?.errorFields) {
        return;
      }
      message.error(error.message || 'Không thể lưu danh mục');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await productApi.deleteCategory(id);
      message.success('Đã xóa danh mục');
      await fetchCategories();
    } catch (error: any) {
      message.error(error.message || 'Không thể xóa danh mục');
    }
  };

  const rows = useMemo(
    () => categories.map((category) => ({ ...category, key: category.id })),
    [categories],
  );

  const columns = [
    {
      title: 'Tên danh mục',
      dataIndex: 'name',
      key: 'name',
      render: (value: string) => (
        <Space>
          <FolderOpenOutlined className="text-primary" />
          <Text strong>{value}</Text>
        </Space>
      ),
    },
    // {
    //   title: 'Slug',
    //   dataIndex: 'slug',
    //   key: 'slug',
    //   render: (value: string) => <Tag color="blue">{value}</Tag>,
    // },
    {
      title: 'Số sản phẩm',
      key: 'productCount',
      align: 'center' as const,
      render: (_: unknown, record: Category) => productCountMap[record.id] || 0,
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: Category) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(record)} />
          <Popconfirm
            title="Xóa danh mục này?"
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý danh mục</Title>
          <Text type="secondary">Quản trị danh mục sản phẩm trên toàn sàn</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchCategories} className="rounded-xl" />
          <Button type="primary" icon={<PlusOutlined />} size="large" className="rounded-xl" onClick={openCreateModal}>
            Thêm danh mục
          </Button>
        </Space>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Table
          columns={columns as any}
          dataSource={rows}
          loading={isLoading}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: 'Chưa có danh mục nào' }}
        />
      </Card>

      <Modal
        title={editingCategory ? 'Cập nhật danh mục' : 'Thêm danh mục mới'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={isSubmitting}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item label="Tên danh mục" name="name" rules={[{ required: true, message: 'Vui lòng nhập tên danh mục' }]}>
            <Input placeholder="Ví dụ: Điện tử" onBlur={(event) => {
              const currentSlug = form.getFieldValue('slug');
              if (!currentSlug) {
                form.setFieldValue('slug', toSlug(event.target.value));
              }
            }} />
          </Form.Item>
          <Form.Item className='hidden' label="Slug" name="slug" rules={[{ required: true, message: 'Vui lòng nhập slug' }]}>
            <Input placeholder="dien-tu" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryManagementPage;