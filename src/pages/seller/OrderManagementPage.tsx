import { Table, Tabs, Button, Space, Input, Tag, Card, Typography, Avatar, Tooltip } from 'antd';
import { 
  SearchOutlined, 
  EyeOutlined, 
  PrinterOutlined, 
  CheckCircleOutlined,
  CloseCircleOutlined,
  CarOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const OrderManagementPage = () => {
  const tabs = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'PENDING', label: 'Chờ xác nhận' },
    { key: 'PROCESSING', label: 'Chờ lấy hàng' },
    { key: 'SHIPPING', label: 'Đang giao' },
    { key: 'DELIVERED', label: 'Đã giao' },
    { key: 'CANCELLED', label: 'Đã hủy' },
    { key: 'RETURNED', label: 'Trả hàng/Hoàn tiền' },
  ];

  const mockOrders = [
    {
      key: '1',
      id: 'ORD-2024-001',
      customer: { name: 'Nguyễn Văn A', avatar: '' },
      total: 1250000,
      paymentMethod: 'COD',
      status: 'PENDING',
      createdAt: '2024-03-22 10:30',
      itemsCount: 2,
    },
    {
      key: '2',
      id: 'ORD-2024-002',
      customer: { name: 'Trần Thị B', avatar: '' },
      total: 450000,
      paymentMethod: 'VNPay',
      status: 'PROCESSING',
      createdAt: '2024-03-22 09:15',
      itemsCount: 1,
    },
    {
      key: '3',
      id: 'ORD-2024-003',
      customer: { name: 'Lê Văn C', avatar: '' },
      total: 890000,
      paymentMethod: 'COD',
      status: 'SHIPPING',
      createdAt: '2024-03-21 15:45',
      itemsCount: 3,
    },
  ];

  const columns = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => <Text strong className="text-primary">{text}</Text>,
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customer',
      key: 'customer',
      render: (customer: any) => (
        <Space>
          <Avatar src={customer.avatar}>{customer.name[0]}</Avatar>
          <Text>{customer.name}</Text>
        </Space>
      ),
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'total',
      key: 'total',
      render: (total: number) => (
        <Text strong>
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(total)}
        </Text>
      ),
    },
    {
      title: 'Thanh toán',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: (method: string) => <Tag color="blue">{method}</Tag>,
    },
    {
      title: 'Ngày đặt',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: any = {
          PENDING: { color: 'orange', text: 'Chờ xác nhận' },
          PROCESSING: { color: 'blue', text: 'Chờ lấy hàng' },
          SHIPPING: { color: 'purple', text: 'Đang giao' },
          DELIVERED: { color: 'green', text: 'Đã giao' },
          CANCELLED: { color: 'red', text: 'Đã hủy' },
        };
        const { color, text } = statusMap[status] || { color: 'default', text: status };
        return <Tag color={color} className="rounded-full px-3">{text}</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Tooltip title="Chi tiết">
            <Button type="text" icon={<EyeOutlined />} />
          </Tooltip>
          {record.status === 'PENDING' && (
            <Tooltip title="Xác nhận đơn">
              <Button type="text" icon={<CheckCircleOutlined className="text-green-500" />} />
            </Tooltip>
          )}
          {record.status === 'PROCESSING' && (
            <Tooltip title="Giao cho vận chuyển">
              <Button type="text" icon={<CarOutlined className="text-blue-500" />} />
            </Tooltip>
          )}
          <Tooltip title="In đơn hàng">
            <Button type="text" icon={<PrinterOutlined />} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Title level={2} className="!m-0 font-black">Quản lý đơn hàng</Title>
        <Text type="secondary">Xử lý và theo dõi trạng thái đơn hàng của bạn</Text>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Tabs 
          defaultActiveKey="ALL" 
          items={tabs} 
          className="mb-4"
          size="large"
        />

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Tìm theo Mã đơn hàng, Tên khách hàng..."
            prefix={<SearchOutlined className="text-slate-400" />}
            className="max-w-md h-10 rounded-xl"
            allowClear
          />
          <Button className="h-10 rounded-xl">Tìm kiếm</Button>
          <div className="flex-1"></div>
          <Button icon={<PrinterOutlined />}>Xuất báo cáo</Button>
        </div>

        <Table
          columns={columns}
          dataSource={mockOrders}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default OrderManagementPage;
