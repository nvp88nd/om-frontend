import { Row, Col, Card, Statistic, Table, Button, Space, Typography, Tag, Divider } from 'antd';
import { DollarCircleOutlined, BankOutlined, HistoryOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const SellerFinancePage = () => {
  const transactions = [
    { key: '1', type: 'INCOME', amount: 1250000, desc: 'Doanh thu đơn hàng #ORD-123', date: '2024-03-22 10:00' },
    { key: '2', type: 'WITHDRAWAL', amount: 5000000, desc: 'Rút tiền về ngân hàng VCB', date: '2024-03-21 15:30' },
    { key: '3', type: 'INCOME', amount: 890000, desc: 'Doanh thu đơn hàng #ORD-124', date: '2024-03-21 09:15' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={2} className="!m-0 font-black">Tài chính & Ví Shop</Title>
        <Button type="primary" icon={<BankOutlined />} size="large" className="rounded-xl shadow-md">Yêu cầu rút tiền</Button>
      </div>

      <Row gutter={24}>
        <Col span={12}>
          <Card className="rounded-2xl border-none shadow-sm bg-primary text-white p-4">
            <Statistic title={<span className="text-white/70">Số dư khả dụng</span>} value={24580000} valueStyle={{ color: 'white', fontWeight: 900, fontSize: 32 }} suffix="đ" />
            <Text className="text-white/60 text-xs">Cập nhật: 5 phút trước</Text>
          </Card>
        </Col>
        <Col span={12}>
          <Card className="rounded-2xl border-none shadow-sm p-4">
            <Statistic title="Đang đóng băng (Chờ đối soát)" value={4500000} valueStyle={{ fontWeight: 800 }} suffix="đ" prefix={<HistoryOutlined />} />
            <Text type="secondary" className="text-xs">Tiền sẽ về ví sau khi đơn hàng hoàn tất</Text>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Lịch sử giao dịch</span>} className="rounded-2xl border-none shadow-sm">
        <Table
          dataSource={transactions}
          pagination={{ pageSize: 5 }}
          columns={[
            { title: 'Thời gian', dataIndex: 'date', key: 'date' },
            { title: 'Nội dung', dataIndex: 'desc', key: 'desc' },
            { 
              title: 'Số tiền', 
              dataIndex: 'amount', 
              key: 'amount', 
              render: (val, record) => (
                <Text strong className={record.type === 'INCOME' ? 'text-green-500' : 'text-red-500'}>
                  {record.type === 'INCOME' ? '+' : '-'} {val.toLocaleString('vi-VN')} đ
                </Text>
              ) 
            },
            { title: 'Loại', dataIndex: 'type', key: 'type', render: (type) => <Tag color={type === 'INCOME' ? 'green' : 'orange'}>{type === 'INCOME' ? 'Cộng tiền' : 'Rút tiền'}</Tag> },
          ]}
        />
      </Card>
    </div>
  );
};

export default SellerFinancePage;
