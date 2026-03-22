import { Row, Col, Card, Statistic, Typography, Table, Tag, Space, Button } from 'antd';
import { RiseOutlined, ShoppingCartOutlined, DollarCircleOutlined, UserOutlined, EyeOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const SellerAnalyticsPage = () => {
  const topProducts = [
    { key: '1', name: 'iPhone 15 Pro Max', sales: 120, revenue: 3500000000, convRate: '12.5%' },
    { key: '2', name: 'MacBook Air M2', sales: 45, revenue: 1100000000, convRate: '8.4%' },
    { key: '3', name: 'AirPods Pro 2', sales: 85, revenue: 510000000, convRate: '15.2%' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2} className="!m-0 font-black">Phân tích kinh doanh</Title>
          <Text type="secondary">Theo dõi các chỉ số tăng trưởng và hành vi khách hàng</Text>
        </div>
        <Button className="rounded-xl border-slate-200">Xuất báo cáo (CSV)</Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col span={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-primary">
            <Statistic title="Lượt xem Shop" value={45800} prefix={<EyeOutlined />} />
            <Text type="success" className="text-xs font-bold">+12% <RiseOutlined /></Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-green-500">
            <Statistic title="Đơn hàng" value={1240} prefix={<ShoppingCartOutlined />} />
            <Text type="success" className="text-xs font-bold">+8% <RiseOutlined /></Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-orange-500">
            <Statistic title="Tỷ lệ chuyển đổi" value={3.5} suffix="%" prefix={<RiseOutlined />} />
            <Text type="danger" className="text-xs font-bold">-2% <RiseOutlined className="rotate-180" /></Text>
          </Card>
        </Col>
        <Col span={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-purple-500">
            <Statistic title="Doanh thu" value={1250000000} prefix={<DollarCircleOutlined />} suffix="đ" />
            <Text type="success" className="text-xs font-bold">+15% <RiseOutlined /></Text>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Top sản phẩm bán chạy</span>} className="rounded-2xl border-none shadow-sm">
        <Table
          dataSource={topProducts}
          pagination={false}
          columns={[
            { title: 'Tên sản phẩm', dataIndex: 'name', key: 'name', render: (text) => <Text strong>{text}</Text> },
            { title: 'Đã bán', dataIndex: 'sales', key: 'sales' },
            { title: 'Doanh thu', dataIndex: 'revenue', key: 'revenue', render: (val) => <Text strong className="text-primary">{val.toLocaleString('vi-VN')} đ</Text> },
            { title: 'Tỷ lệ chuyển đổi', dataIndex: 'convRate', key: 'convRate' },
            { title: 'Xu hướng', key: 'trend', render: () => <Tag color="green">Tăng</Tag> },
          ]}
        />
      </Card>
    </div>
  );
};

export default SellerAnalyticsPage;
