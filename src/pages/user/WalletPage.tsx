import { Card, Typography, Row, Col, Statistic, Table, Button, Space, Tag, Divider } from 'antd';
import { WalletOutlined, PlusCircleOutlined, HistoryOutlined, ArrowRightOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const WalletPage = () => {
  const transactions = [
    { key: '1', type: 'PAYMENT', amount: 1250000, desc: 'Thanh toán đơn hàng #ORD-9921', date: '2024-03-22 10:30' },
    { key: '2', type: 'TOPUP', amount: 2000000, desc: 'Nạp tiền vào ví qua VNPay', date: '2024-03-20 14:00' },
    { key: '3', type: 'REFUND', amount: 450000, desc: 'Hoàn tiền đơn hàng #ORD-8812', date: '2024-03-18 09:15' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={3} className="!m-0 font-black">Ví OpenMarket</Title>
        <Button type="primary" icon={<PlusCircleOutlined />} size="large" className="rounded-xl shadow-md">Nạp tiền vào ví</Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm bg-gradient-to-br from-primary to-orange-400 text-white overflow-hidden relative">
        <div className="relative z-10 p-4">
          <Statistic 
            title={<span className="text-white/80 font-medium">Số dư hiện tại</span>} 
            value={5850000} 
            valueStyle={{ color: 'white', fontWeight: 900, fontSize: 36 }} 
            suffix="đ" 
          />
          <div className="mt-6 flex gap-4">
            <Button className="bg-white/20 border-none text-white hover:!bg-white/30 rounded-lg">Liên kết ngân hàng</Button>
            <Button className="bg-white/20 border-none text-white hover:!bg-white/30 rounded-lg">Thiết lập mã PIN</Button>
          </div>
        </div>
        <WalletOutlined className="absolute right-[-20px] bottom-[-20px] text-[150px] text-white/10 rotate-12" />
      </Card>

      <Row gutter={16}>
        <Col span={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4">
            <Text type="secondary" className="block mb-1">Tổng chi tiêu tháng này</Text>
            <Title level={4} className="!m-0">3,450,000 đ</Title>
          </Card>
        </Col>
        <Col span={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4">
            <Text type="secondary" className="block mb-1">Số tiền được hoàn</Text>
            <Title level={4} className="!m-0 text-green-500">450,000 đ</Title>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold flex items-center gap-2"><HistoryOutlined /> Lịch sử giao dịch</span>} className="rounded-2xl border-none shadow-sm">
        <Table
          dataSource={transactions}
          pagination={false}
          columns={[
            { title: 'Thời gian', dataIndex: 'date', key: 'date', render: (text) => <Text type="secondary" className="text-xs">{text}</Text> },
            { title: 'Nội dung', dataIndex: 'desc', key: 'desc', render: (text) => <Text className="text-sm">{text}</Text> },
            { 
              title: 'Số tiền', 
              dataIndex: 'amount', 
              key: 'amount', 
              align: 'right' as const,
              render: (val, record) => (
                <Text strong className={record.type === 'TOPUP' || record.type === 'REFUND' ? 'text-green-500' : 'text-red-500'}>
                  {record.type === 'TOPUP' || record.type === 'REFUND' ? '+' : '-'} {val.toLocaleString('vi-VN')} đ
                </Text>
              ) 
            },
            { 
              title: 'Trạng thái', 
              key: 'status', 
              align: 'center' as const,
              render: () => <Tag color="green" className="rounded-full">Thành công</Tag> 
            },
          ]}
        />
        <div className="mt-4 text-center">
          <Button type="link" icon={<ArrowRightOutlined />} iconPosition="right">Xem tất cả giao dịch</Button>
        </div>
      </Card>
    </div>
  );
};

export default WalletPage;
