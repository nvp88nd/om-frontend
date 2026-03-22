import { Table, Button, Space, Card, Typography, Image, Tag, Modal, Form, Upload, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, InboxOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Title, Text } = Typography;
const { Dragger } = Upload;

const BannerManagementPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const mockBanners = [
    { id: 'B1', title: 'Sale Hè Rực Rỡ', image: 'https://via.placeholder.com/600x200', position: 'HOME_TOP', status: 'ACTIVE' },
    { id: 'B2', title: 'Black Friday 2024', image: 'https://via.placeholder.com/600x200', position: 'HOME_CENTER', status: 'INACTIVE' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={2} className="!m-0 font-black">Quản lý Banner</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>Thêm Banner</Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm overflow-hidden"><Table dataSource={mockBanners} columns={[
        { title: 'Hình ảnh', dataIndex: 'image', key: 'image', render: (src) => <Image width={150} src={src} className="rounded-md" /> },
        { title: 'Tiêu đề', dataIndex: 'title', key: 'title', render: (text) => <Text strong>{text}</Text> },
        { title: 'Vị trí', dataIndex: 'position', key: 'position', render: (pos) => <Tag color="blue">{pos}</Tag> },
        { title: 'Trạng thái', dataIndex: 'status', key: 'status', render: (s) => <Tag color={s === 'ACTIVE' ? 'green' : 'default'}>{s === 'ACTIVE' ? 'Đang hiển thị' : 'Đã ẩn'}</Tag> },
        { title: 'Thao tác', key: 'action', render: () => <Space><Button icon={<EditOutlined />} /><Button danger icon={<DeleteOutlined />} /></Space> },
      ]} /></Card>

      <Modal title="Thêm Banner mới" open={isModalOpen} onCancel={() => setIsModalOpen(false)} okText="Lưu Banner" cancelText="Hủy">
        <Form layout="vertical" className="mt-4">
          <Form.Item label="Tiêu đề banner" rules={[{ required: true }]}><Input placeholder="Ví dụ: Chương trình Flash Sale tháng 3" /></Form.Item>
          <Form.Item label="Hình ảnh"><Dragger className="rounded-xl"><p className="ant-upload-drag-icon"><PlusOutlined /></p><p className="ant-upload-text">Tải ảnh lên</p></Dragger></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

const Input = (props: any) => <div className="ant-form-item-control-input"><div className="ant-form-item-control-input-content"><input className="ant-input h-10 rounded-lg px-3 w-full border border-slate-200" {...props} /></div></div>;

export default BannerManagementPage;
