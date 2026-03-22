import { Row, Col, Card, Statistic, Typography, Table, Tag, Space, Button, List, Avatar } from 'antd';
import { 
  ArrowUpOutlined, 
  UserOutlined, 
  ShopOutlined, 
  ShoppingOutlined, 
  DollarCircleOutlined,
  RiseOutlined,
  TeamOutlined,
  AlertOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const AdminDashboardPage = () => {
  // Mock data cho thống kê tổng quan
  const stats = [
    { title: 'Tổng doanh thu sàn', value: 1250800000, prefix: <DollarCircleOutlined />, suffix: 'VND', trend: '+15.2%', isUp: true },
    { title: 'Người dùng mới', value: 1240, prefix: <UserOutlined />, trend: '+8.4%', isUp: true },
    { title: 'Gian hàng mới', value: 85, prefix: <ShopOutlined />, trend: '+12.1%', isUp: true },
    { title: 'Đơn hàng hôm nay', value: 456, prefix: <ShoppingOutlined />, trend: '-2.5%', isUp: false },
  ];

  // Mock data cho các gian hàng mới chờ duyệt
  const pendingShops = [
    { id: '1', name: 'Gia Dụng Thông Minh 247', owner: 'Nguyễn Văn A', date: '2024-03-22', category: 'Gia dụng' },
    { id: '2', name: 'Thời Trang Mix & Match', owner: 'Trần Thị B', date: '2024-03-22', category: 'Thời trang' },
    { id: '3', name: 'TechWorld Official', owner: 'Lê Văn C', date: '2024-03-21', category: 'Điện tử' },
  ];

  // Mock data cho các hoạt động gần đây
  const activities = [
    { type: 'USER', text: 'Người dùng mới @johndoe vừa đăng ký.', time: '5 phút trước' },
    { type: 'SHOP', text: 'Shop "Hoa Tươi Đà Lạt" yêu cầu phê duyệt.', time: '15 phút trước' },
    { type: 'REPORT', text: 'Có 1 báo cáo vi phạm sản phẩm mới.', time: '1 giờ trước' },
    { type: 'ORDER', text: 'Giao dịch #ORD-9921 hoàn tất thành công.', time: '2 giờ trước' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <Title level={2} className="!m-0 font-black text-slate-800">Bảng điều khiển hệ thống</Title>
        <Text type="secondary">Cập nhật tình hình hoạt động của sàn thương mại điện tử trong hôm nay</Text>
      </div>

      {/* Stats Grid */}
      <Row gutter={[24, 24]}>
        {stats.map((stat, idx) => (
          <Col key={idx} xs={24} sm={12} lg={6}>
            <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-all">
              <Statistic
                title={<span className="text-slate-500 font-medium uppercase tracking-wider text-xs">{stat.title}</span>}
                value={stat.value}
                prefix={<span className="text-slate-400 mr-2">{stat.prefix}</span>}
                suffix={stat.suffix}
                valueStyle={{ fontWeight: 900, color: '#1e293b' }}
              />
              <div className="mt-4 flex items-center gap-2">
                <Text className={`font-bold ${stat.isUp ? 'text-green-500' : 'text-red-500'}`}>
                  {stat.trend} <RiseOutlined className={stat.isUp ? '' : 'rotate-180'} />
                </Text>
                <Text type="secondary" className="text-[10px]">so với tuần trước</Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]}>
        {/* Pending Approvals */}
        <Col xs={24} xl={16}>
          <Card 
            title={<span className="font-bold flex items-center gap-2"><ShopOutlined /> Gian hàng chờ phê duyệt</span>} 
            extra={<Button type="link">Xem tất cả</Button>}
            className="rounded-2xl border-none shadow-sm h-full"
          >
            <Table 
              dataSource={pendingShops} 
              pagination={false}
              rowKey="id"
              columns={[
                { title: 'Tên gian hàng', dataIndex: 'name', key: 'name', render: (text) => <Text strong>{text}</Text> },
                { title: 'Chủ sở hữu', dataIndex: 'owner', key: 'owner' },
                { title: 'Ngành hàng', dataIndex: 'category', key: 'category', render: (cat) => <Tag color="blue">{cat}</Tag> },
                { title: 'Ngày gửi', dataIndex: 'date', key: 'date' },
                { 
                  title: 'Thao tác', 
                  key: 'action', 
                  render: () => (
                    <Space>
                      <Button type="primary" size="small" className="rounded-md">Duyệt</Button>
                      <Button size="small" className="rounded-md">Chi tiết</Button>
                    </Space>
                  ) 
                },
              ]}
            />
          </Card>
        </Col>

        {/* Recent Activities */}
        <Col xs={24} xl={8}>
          <Card 
            title={<span className="font-bold flex items-center gap-2"><AlertOutlined /> Hoạt động gần đây</span>} 
            className="rounded-2xl border-none shadow-sm h-full"
          >
            <List
              itemLayout="horizontal"
              dataSource={activities}
              renderItem={(item) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={
                      <Avatar 
                        icon={item.type === 'USER' ? <TeamOutlined /> : <AlertOutlined />} 
                        className={item.type === 'USER' ? 'bg-blue-100 text-blue-500' : 'bg-orange-100 text-orange-500'}
                      />
                    }
                    title={<Text className="text-sm">{item.text}</Text>}
                    description={<Text type="secondary" className="text-xs">{item.time}</Text>}
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboardPage;
