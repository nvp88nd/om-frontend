import { Table, Button, Space, Input, Tag, Card, Typography, Image, Badge, Tooltip } from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  EyeOutlined,
  FilterOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const ProductManagementPage = () => {
  const navigate = useNavigate();

  // Mock data cho danh sách sản phẩm
  const mockProducts = [
    {
      id: '1',
      name: 'iPhone 15 Pro Max 256GB - Titan Tự Nhiên',
      image: 'https://placeholder.com/150',
      category: 'Điện thoại',
      price: 29990000,
      stock: 45,
      sold: 120,
      status: 'ACTIVE',
    },
    {
      id: '2',
      name: 'MacBook Air M2 13 inch 8GB/256GB',
      image: 'https://placeholder.com/150',
      category: 'Laptop',
      price: 24500000,
      stock: 12,
      sold: 85,
      status: 'OUT_OF_STOCK',
    },
    {
      id: '3',
      name: 'Tai nghe AirPods Pro Gen 2 MagSafe',
      image: 'https://placeholder.com/150',
      category: 'Phụ kiện',
      price: 5990000,
      stock: 0,
      sold: 340,
      status: 'HIDDEN',
    },
  ];

  const columns = [
    {
      title: 'Sản phẩm',
      key: 'product',
      width: 400,
      render: (_: any, record: any) => (
        <Space size="middle">
          <Image
            width={60}
            height={60}
            src={record.image}
            fallback="https://via.placeholder.com/60"
            className="rounded-lg object-cover border border-slate-100"
          />
          <div className="flex flex-col">
            <Text strong className="text-slate-800 hover:text-primary cursor-pointer transition-colors line-clamp-2 max-w-[300px]">
              {record.name}
            </Text>
            <Text type="secondary" className="text-xs">ID: {record.id}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Phân loại',
      dataIndex: 'category',
      key: 'category',
    },
    {
      title: 'Giá bán',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => (
        <Text strong className="text-primary">
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)}
        </Text>
      ),
    },
    {
      title: 'Kho hàng',
      dataIndex: 'stock',
      key: 'stock',
      render: (stock: number) => (
        <Badge count={stock} overflowCount={999} color={stock < 10 ? 'red' : 'green'} />
      ),
    },
    {
      title: 'Đã bán',
      dataIndex: 'sold',
      key: 'sold',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: any = {
          ACTIVE: { color: 'green', text: 'Đang bán' },
          OUT_OF_STOCK: { color: 'orange', text: 'Hết hàng' },
          HIDDEN: { color: 'default', text: 'Đã ẩn' },
        };
        const { color, text } = statusMap[status] || { color: 'default', text: 'Không xác định' };
        return <Tag color={color} className="rounded-full px-3">{text}</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center' as const,
      render: (_: any, record: any) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button type="text" icon={<EyeOutlined />} size="small" />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button 
              type="text" 
              icon={<EditOutlined className="text-blue-500" />} 
              size="small"
              onClick={() => navigate(`/seller-center/products/edit/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Button type="text" icon={<DeleteOutlined className="text-red-500" />} size="small" />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý sản phẩm</Title>
          <Text type="secondary">Quản lý kho hàng và thông tin sản phẩm của bạn</Text>
        </div>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          size="large"
          className="rounded-xl font-bold shadow-md shadow-primary/20"
          onClick={() => navigate('/seller-center/products/create')}
        >
          Thêm sản phẩm mới
        </Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Tìm kiếm theo tên sản phẩm, ID..."
            prefix={<SearchOutlined className="text-slate-400" />}
            className="max-w-md h-10 rounded-xl"
            allowClear
          />
          <Button icon={<FilterOutlined />} className="h-10 rounded-xl">Bộ lọc</Button>
          <div className="flex-1"></div>
          <Space>
            <Button type="link">Tất cả (45)</Button>
            <Button type="link" className="text-slate-500">Đang bán (32)</Button>
            <Button type="link" className="text-slate-500">Chờ duyệt (5)</Button>
            <Button type="link" className="text-slate-500">Hết hàng (8)</Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={mockProducts}
          rowKey="id"
          pagination={{
            pageSize: 10,
            showTotal: (total) => `Tổng cộng ${total} sản phẩm`,
          }}
          className="seller-product-table"
        />
      </Card>
    </div>
  );
};

export default ProductManagementPage;
