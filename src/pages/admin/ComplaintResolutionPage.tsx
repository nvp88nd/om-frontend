import { Table, Button, Space, Card, Typography, Tag, Badge, message } from 'antd';
import { EyeOutlined, MessageOutlined, SafetyCertificateOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const ComplaintResolutionPage = () => {
  const mockComplaints = [
    {
      id: 'C1',
      orderId: 'ORD-123',
      reporter: 'Nguyễn Văn A',
      defendant: 'Shop Điện Tử 24h',
      reason: 'Sản phẩm lỗi, không giống mô tả',
      status: 'OPEN',
      createdAt: '2024-03-22 10:00',
    },
    {
      id: 'C2',
      orderId: 'ORD-456',
      reporter: 'Trần Thị B',
      defendant: 'Fashion Store',
      reason: 'Chưa nhận được hàng nhưng trạng thái đã giao',
      status: 'PROCESSING',
      createdAt: '2024-03-22 11:30',
    },
  ];

  const columns = [
    { title: 'Mã khiếu nại', dataIndex: 'id', key: 'id', render: (text: string) => <Text strong>{text}</Text> },
    { title: 'Đơn hàng', dataIndex: 'orderId', key: 'orderId', render: (text: string) => <Text className="text-primary">{text}</Text> },
    { title: 'Người khiếu nại', dataIndex: 'reporter', key: 'reporter' },
    { title: 'Bên bị khiếu nại', dataIndex: 'defendant', key: 'defendant' },
    { title: 'Lý do', dataIndex: 'reason', key: 'reason', ellipsis: true },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const map: any = { OPEN: { color: 'red', text: 'Mới' }, PROCESSING: { color: 'orange', text: 'Đang xử lý' }, RESOLVED: { color: 'green', text: 'Đã giải quyết' } };
        const { color, text } = map[status];
        return <Tag color={color}>{text}</Tag>;
      },
    },
    { title: 'Ngày gửi', dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: 'Thao tác',
      key: 'action',
      render: () => (
        <Space>
          <Button icon={<EyeOutlined />}>Chi tiết</Button>
          <Button type="primary" size="small" icon={<MessageOutlined />}>Liên hệ</Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Title level={2} className="!m-0 font-black">Xử lý khiếu nại</Title>
        <Text type="secondary">Giải quyết các tranh chấp và đảm bảo quyền lợi người dùng</Text>
      </div>
      <Card className="rounded-2xl border-none shadow-sm"><Table columns={columns} dataSource={mockComplaints} rowKey="id" /></Card>
    </div>
  );
};

export default ComplaintResolutionPage;
