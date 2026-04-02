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
  const [form] = Form.useForm();

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await productApi.getCategories();
      setCategories(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i danh m?c');
      setCategories([]);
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
        message.success('C?p nh?t danh m?c th�nh c�ng');
      } else {
        await productApi.createCategory(payload);
        message.success('T?o danh m?c th�nh c�ng');
      }

      setIsModalOpen(false);
      form.resetFields();
      await fetchCategories();
    } catch (error: any) {
      if (error?.errorFields) {
        return;
      }
      message.error(error.message || 'Kh�ng th? luu danh m?c');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await productApi.deleteCategory(id);
      message.success('�� x�a danh m?c');
      await fetchCategories();
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? x�a danh m?c');
    }
  };

  const rows = useMemo(
    () => categories.map((category) => ({ ...category, key: category.id })),
    [categories],
  );

  const columns = [
    {
      title: 'T�n danh m?c',
      dataIndex: 'name',
      key: 'name',
      render: (value: string) => (
        <Space>
          <FolderOpenOutlined className="text-primary" />
          <Text strong>{value}</Text>
        </Space>
      ),
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
      key: 'slug',
      render: (value: string) => <Tag color="blue">{value}</Tag>,
    },
    {
      title: 'S? s?n ph?m',
      key: 'productCount',
      align: 'center' as const,
      render: () => '-',
    },
    {
      title: 'Thao t�c',
      key: 'action',
      render: (_: unknown, record: Category) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(record)} />
          <Popconfirm
            title="X�a danh m?c n�y?"
            okText="X�a"
            cancelText="H?y"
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
          <Title level={2} className="!m-0 font-black">Qu?n l� danh m?c</Title>
          <Text type="secondary">Qu?n tr? danh m?c s?n ph?m tr�n to�n s�n</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchCategories} className="rounded-xl" />
          <Button type="primary" icon={<PlusOutlined />} size="large" className="rounded-xl" onClick={openCreateModal}>
            Th�m danh m?c
          </Button>
        </Space>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Table
          columns={columns as any}
          dataSource={rows}
          loading={isLoading}
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: 'Chua c� danh m?c n�o' }}
        />
      </Card>

      <Modal
        title={editingCategory ? 'C?p nh?t danh m?c' : 'Th�m danh m?c m?i'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={isSubmitting}
        okText="Luu"
        cancelText="H?y"
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item label="T�n danh m?c" name="name" rules={[{ required: true, message: 'Vui l�ng nh?p t�n danh m?c' }]}>
            <Input placeholder="V� d?: �i?n t?" onBlur={(event) => {
              const currentSlug = form.getFieldValue('slug');
              if (!currentSlug) {
                form.setFieldValue('slug', toSlug(event.target.value));
              }
            }} />
          </Form.Item>
          <Form.Item label="Slug" name="slug" rules={[{ required: true, message: 'Vui l�ng nh?p slug' }]}>
            <Input placeholder="dien-tu" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryManagementPage;

