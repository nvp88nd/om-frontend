import { Row, Col, Card, Statistic, Typography, Table, Tag, Space, Button } from 'antd';
import { 
  ArrowUpOutlined, 
  ShoppingCartOutlined, 
  DollarCircleOutlined, 
  InboxOutlined, 
  StarOutlined,
  EyeOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const SellerDashboardPage = () => {
  // Mock data for statistics
  const stats = [
    { title: 'Tổng doanh thu', value: 45280000, prefix: <DollarCircleOutlined />, suffix: 'VND', trend: '+12.5%', isUp: true },
    { title: 'Đơn hàng mới', value: 24, prefix: <ShoppingCartOutlined />, trend: '+4', isUp: true },
    { title: 'Sản phẩm đang bán', value: 156, prefix: <InboxOutlined />, trend: '0', isUp: true },
    { title: 'Đánh giá shop', value: 4.8, prefix: <StarOutlined />, suffix: '/ 5', trend: '+0.2', isUp: true },
  ];

  // Mock data for recent orders
  const recentOrders = [
    { key: '1', id: 'ORD-9921', customer: 'Nguyễn Văn A', total: 1250000, status: 'PENDING', date: '2024-03-22' },
    { key: '2', id: 'ORD-9920', customer: 'Trần Thị B', total: 450000, status: 'PROCESSING', date: '2024-03-22' },
    { key: '3', id: 'ORD-9919', customer: 'Lê Văn C', total: 890000, status: 'SHIPPED', date: '2024-03-21' },
    { key: '4', id: 'ORD-9918', customer: 'Phạm Minh D', total: 2100000, status: 'DELIVERED', date: '2024-03-21' },
  ];

  const columns = [
    { title: 'Mã đơn hàng', dataIndex: 'id', key: 'id', render: (text: string) => <span className="font-bold text-primary">{text}</span> },
    { title: 'Khách hàng', dataIndex: 'customer', key: 'customer' },
    { title: 'Ngày đặt', dataIndex: 'date', key: 'date' },
    { 
      title: 'Tổng tiền', 
      dataIndex: 'total', 
      key: 'total', 
      render: (val: number) => <span className="font-bold">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val)}</span> 
    },
    { 
      title: 'Trạng thái', 
      dataIndex: 'status', 
      key: 'status',
      render: (status: string) => {
        const colors: any = { PENDING: 'orange', PROCESSING: 'blue', SHIPPED: 'purple', DELIVERED: 'green' };
        return <Tag color={colors[status]}>{status}</Tag>;
      }
    },
    { 
      title: 'Thao tác', 
      key: 'action',
      render: () => <Button size="small" icon={<EyeOutlined />}>Chi tiết</Button>
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <Title level={2} className="!m-0 font-black">Tổng quan kinh doanh</Title>
        <Text type="secondary">Theo dõi hiệu quả bán hàng của bạn trong 30 ngày qua</Text>
      </div>

      {/* Stats Grid */}
      <Row gutter={[24, 24]}>
        {stats.map((stat, idx) => (
          <Col key={idx} xs={24} sm={12} lg={6}>
            <Card className="rounded-2xl border-none shadow-sm overflow-hidden group hover:shadow-md transition-all">
              <Statistic
                title={<span className="text-slate-500 font-medium uppercase tracking-wider text-xs">{stat.title}</span>}
                value={stat.value}
                prefix={<span className="text-primary mr-2">{stat.prefix}</span>}
                suffix={stat.suffix}
                valueStyle={{ fontWeight: 900, color: '#1e293b' }}
              />
              <div className="mt-4 flex items-center gap-2">
                <Tag color={stat.isUp ? 'success' : 'error'} className="border-none font-bold rounded-md">
                  <ArrowUpOutlined className={stat.isUp ? '' : 'rotate-180'} /> {stat.trend}
                </Tag>
                <Text type="secondary" className="text-[10px]">so với tháng trước</Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]}>
        {/* Recent Orders Table */}
        <Col xs={24} xl={16}>
          <Card 
            title={<span className="font-bold">Đơn hàng gần đây</span>} 
            extra={<Button type="link">Xem tất cả</Button>}
            className="rounded-2xl border-none shadow-sm h-full"
          >
            <Table columns={columns} dataSource={recentOrders} pagination={false} size="middle" />
          </Card>
        </Col>

        {/* Action Shortcuts */}
        <Col xs={24} xl={8}>
          <Card title={<span className="font-bold">Lối tắt nhanh</span>} className="rounded-2xl border-none shadow-sm">
            <div className="grid grid-cols-1 gap-4">
              <Button size="large" block icon={<InboxOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group">
                <span>Thêm sản phẩm mới</span>
                <span className="text-slate-300 group-hover:text-primary">➔</span>
              </Button>
              <Button size="large" block icon={<StarOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group">
                <span>Xem đánh giá Shop</span>
                <span className="text-slate-300 group-hover:text-primary">➔</span>
              </Button>
              <Button size="large" block icon={<DollarCircleOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group">
                <span>Quản lý ví Shop</span>
                <span className="text-slate-300 group-hover:text-primary">➔</span>
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SellerDashboardPage;
