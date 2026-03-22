import { Table, Button, Space, Card, Typography, Input, Tag, message } from 'antd';
import { PlusOutlined, DeleteOutlined, SearchOutlined, WarningOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Title, Text } = Typography;

const ForbiddenKeywordsPage = () => {
  const [keywords, setKeywords] = useState([
    { key: '1', word: 'hàng giả', type: 'CONTENT', createdAt: '2024-03-22' },
    { key: '2', word: 'ma túy', type: 'STRICT', createdAt: '2024-03-22' },
    { key: '3', word: 'vũ khí', type: 'STRICT', createdAt: '2024-03-21' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2} className="!m-0 font-black">Từ khóa bị cấm</Title>
          <Text type="secondary">Quản lý các từ khóa sẽ bị hệ thống tự động lọc hoặc cảnh báo</Text>
        </div>
        <Button type="primary" icon={<PlusOutlined />} className="rounded-xl shadow-md">Thêm từ khóa</Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm overflow-hidden">
        <div className="mb-4 flex gap-4"><Input placeholder="Tìm kiếm từ khóa..." prefix={<SearchOutlined />} className="max-w-xs rounded-lg" /></div>
        <Table dataSource={keywords} columns={[
          { title: 'Từ khóa', dataIndex: 'word', key: 'word', render: (text) => <Text strong className="text-red-500"><WarningOutlined /> {text}</Text> },
          { title: 'Loại vi phạm', dataIndex: 'type', key: 'type', render: (t) => <Tag color={t === 'STRICT' ? 'error' : 'warning'}>{t === 'STRICT' ? 'Cấm tuyệt đối' : 'Cảnh báo'}</Tag> },
          { title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt' },
          { title: 'Thao tác', key: 'action', render: () => <Button danger icon={<DeleteOutlined />} type="text" /> },
        ]} />
      </Card>
    </div>
  );
};

export default ForbiddenKeywordsPage;
