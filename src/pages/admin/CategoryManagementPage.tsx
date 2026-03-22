import { Table, Button, Space, Input, Card, Typography, Modal, Form, message, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, FolderOpenOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Title, Text } = Typography;

const CategoryManagementPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  const mockCategories = [
    {
      key: '1',
      name: 'Điện tử',
      slug: 'dien-tu',
      productCount: 1250,
      status: 'ACTIVE',
      children: [
        { key: '1-1', name: 'Điện thoại', slug: 'dien-thoai', productCount: 800, status: 'ACTIVE' },
        { key: '1-2', name: 'Laptop', slug: 'laptop', productCount: 450, status: 'ACTIVE' },
      ],
    },
    {
      key: '2',
      name: 'Thời trang',
      slug: 'thoi-trang',
      productCount: 3400,
      status: 'ACTIVE',
      children: [
        { key: '2-1', name: 'Nam', slug: 'thoi-trang-nam', productCount: 1500, status: 'ACTIVE' },
        { key: '2-2', name: 'Nữ', slug: 'thoi-trang-nu', productCount: 1900, status: 'ACTIVE' },
      ],
    },
  ];

  const columns = [
    { title: 'Tên danh mục', dataIndex: 'name', key: 'name', render: (text: string) => <Space><FolderOpenOutlined className="text-primary" /> <Text strong>{text}</Text></Space> },
    { title: 'Slug', dataIndex: 'slug', key: 'slug' },
    { title: 'Số sản phẩm', dataIndex: 'productCount', key: 'productCount', align: 'center' as const },
    { title: 'Trạng thái', dataIndex: 'status', key: 'status', render: () => <Tag color="green">Hiển thị</Tag> },
    {
      title: 'Thao tác',
      key: 'action',
      render: () => (
        <Space>
          <Button type="text" icon={<EditOutlined />} />
          <Button type="text" danger icon={<DeleteOutlined />} />
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý danh mục</Title>
          <Text type="secondary">Cấu trúc cây danh mục sản phẩm trên toàn sàn</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} size="large" className="rounded-xl shadow-md" onClick={() => setIsModalOpen(true)}>Thêm danh mục</Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Table columns={columns} dataSource={mockCategories} pagination={false} className="category-table" />
      </Card>

      <Modal title="Thêm danh mục mới" open={isModalOpen} onCancel={() => setIsModalOpen(false)} onOk={() => form.submit()} okText="Lưu lại" cancelText="Hủy">
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item label="Tên danh mục" name="name" rules={[{ required: true }]}><Input placeholder="Ví dụ: Đồ gia dụng" /></Form.Item>
          <Form.Item label="Danh mục cha (nếu có)" name="parentId"><Input placeholder="Để trống nếu là danh mục gốc" /></Form.Item>
          <Form.Item label="Mô tả" name="description"><Input.TextArea placeholder="Mô tả ngắn gọn về danh mục..." /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryManagementPage;
