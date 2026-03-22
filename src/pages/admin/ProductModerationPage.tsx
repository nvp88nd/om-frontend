import { Table, Button, Space, Card, Typography, Image, Tag, message, Tooltip } from 'antd';
import { EyeOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const ProductModerationPage = () => {
  const mockPendingProducts = [
    {
      id: 'P1',
      name: 'iPhone 15 Pro Max 256GB Gold',
      shopName: 'Tech World Official',
      image: 'https://via.placeholder.com/150',
      price: 29990000,
      createdAt: '2024-03-22 14:00',
    },
    {
      id: 'P2',
      name: 'Váy Hoa Vintage Boho',
      shopName: 'Mix & Match Store',
      image: 'https://via.placeholder.com/150',
      price: 450000,
      createdAt: '2024-03-22 15:30',
    },
  ];

  const columns = [
    {
      title: 'Sản phẩm',
      key: 'product',
      width: 400,
      render: (_: any, record: any) => (
        <Space size="middle">
          <Image width={60} height={60} src={record.image} className="rounded-lg border shadow-sm" />
          <div className="flex flex-col">
            <Text strong className="line-clamp-2">{record.name}</Text>
            <Text type="secondary" className="text-xs">ID: {record.id}</Text>
          </div>
        </Space>
      ),
    },
    { title: 'Gian hàng', dataIndex: 'shopName', key: 'shopName', render: (text: string) => <Tag color="blue">{text}</Tag> },
    { title: 'Giá bán', dataIndex: 'price', key: 'price', render: (val: number) => <Text strong className="text-primary">{val.toLocaleString('vi-VN')} đ</Text> },
    { title: 'Ngày đăng', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: 'Thao tác',
      key: 'action',
      render: () => (
        <Space>
          <Tooltip title="Xem chi tiết"><Button icon={<EyeOutlined />} /></Tooltip>
          <Button type="primary" size="small" className="bg-green-500 hover:bg-green-600 border-none" onClick={() => message.success('Đã duyệt sản phẩm')}>Duyệt</Button>
          <Button danger size="small" onClick={() => message.error('Đã từ chối sản phẩm')}>Từ chối</Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Title level={2} className="!m-0 font-black">Kiểm duyệt sản phẩm</Title>
        <Text type="secondary">Xác minh nội dung sản phẩm trước khi hiển thị cho người dùng</Text>
      </div>
      <Card className="rounded-2xl border-none shadow-sm"><Table columns={columns} dataSource={mockPendingProducts} rowKey="id" /></Card>
    </div>
  );
};

export default ProductModerationPage;
