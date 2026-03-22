import { Table, Button, Space, Card, Typography, Statistic, Row, Col, Tag, Modal, message } from 'antd';
import { TransactionOutlined, CheckCircleOutlined, CloseCircleOutlined, DollarCircleOutlined, BankOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Title, Text } = Typography;

const AdminFinancePage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const mockWithdrawals = [
    { id: 'W1', shopName: 'Tech World Official', amount: 5000000, bank: 'VCB - 123456789', status: 'PENDING', date: '2024-03-22 09:00' },
    { id: 'W2', shopName: 'Mix & Match Store', amount: 2500000, bank: 'MB - 987654321', status: 'PENDING', date: '2024-03-22 10:30' },
  ];

  return (
    <div className="space-y-6">
      <Title level={2} className="!m-0 font-black">Tài chính & Đối soát</Title>

      <Row gutter={24}>
        <Col span={8}>
          <Card className="rounded-2xl border-none shadow-sm"><Statistic title="Tổng tiền trong hệ thống" value={2450800000} suffix="đ" prefix={<DollarCircleOutlined />} /></Card>
        </Col>
        <Col span={8}>
          <Card className="rounded-2xl border-none shadow-sm"><Statistic title="Lợi nhuận sàn (Phí dịch vụ)" value={125000000} suffix="đ" valueStyle={{ color: '#52c41a' }} /></Card>
        </Col>
        <Col span={8}>
          <Card className="rounded-2xl border-none shadow-sm"><Statistic title="Yêu cầu rút tiền chờ duyệt" value={12} prefix={<BankOutlined />} valueStyle={{ color: '#faad14' }} /></Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Yêu cầu rút tiền mới nhất</span>} className="rounded-2xl border-none shadow-sm">
        <Table
          dataSource={mockWithdrawals}
          pagination={false}
          columns={[
            { title: 'Mã lệnh', dataIndex: 'id', key: 'id' },
            { title: 'Gian hàng', dataIndex: 'shopName', key: 'shopName', render: (text) => <Text strong>{text}</Text> },
            { title: 'Số tiền rút', dataIndex: 'amount', key: 'amount', render: (val) => <Text strong className="text-primary">{val.toLocaleString('vi-VN')} đ</Text> },
            { title: 'Ngân hàng thụ hưởng', dataIndex: 'bank', key: 'bank' },
            { title: 'Ngày yêu cầu', dataIndex: 'date', key: 'date' },
            {
              title: 'Thao tác',
              key: 'action',
              render: () => (
                <Space>
                  <Button type="primary" size="small" className="bg-green-500 border-none" onClick={() => message.success('Đã duyệt lệnh chuyển tiền')}>Phê duyệt</Button>
                  <Button danger size="small">Từ chối</Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default AdminFinancePage;
