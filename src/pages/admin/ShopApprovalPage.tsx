import { Table, Button, Space, Tag, Card, Typography, Modal, Descriptions, Badge, message } from 'antd';
import { 
  CheckCircleOutlined, 
  CloseCircleOutlined, 
  EyeOutlined, 
  ShopOutlined,
  FileSearchOutlined
} from '@ant-design/icons';
import { useState } from 'react';

const { Title, Text } = Typography;

const ShopApprovalPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState<any>(null);

  const mockPendingShops = [
    {
      id: '1',
      shopName: 'Gia Dụng Thông Minh 247',
      ownerName: 'Nguyễn Văn A',
      email: 'vana@gmail.com',
      phone: '0901234567',
      category: 'Gia dụng',
      taxCode: '123456789',
      address: '123 Đường ABC, Quận 1, TP.HCM',
      status: 'PENDING',
      createdAt: '2024-03-22 10:00',
    },
    {
      id: '2',
      shopName: 'Thời Trang Mix & Match',
      ownerName: 'Trần Thị B',
      email: 'thib@gmail.com',
      phone: '0902345678',
      category: 'Thời trang',
      taxCode: '987654321',
      address: '456 Đường XYZ, Quận 3, TP.HCM',
      status: 'PENDING',
      createdAt: '2024-03-22 09:30',
    },
  ];

  const columns = [
    {
      title: 'Tên gian hàng',
      dataIndex: 'shopName',
      key: 'shopName',
      render: (text: string) => <Text strong className="text-primary">{text}</Text>,
    },
    {
      title: 'Chủ sở hữu',
      dataIndex: 'ownerName',
      key: 'ownerName',
    },
    {
      title: 'Ngành hàng',
      dataIndex: 'category',
      key: 'category',
      render: (cat: string) => <Tag color="blue">{cat}</Tag>,
    },
    {
      title: 'Ngày gửi yêu cầu',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: () => <Badge status="processing" text="Chờ phê duyệt" />,
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button 
            icon={<EyeOutlined />} 
            onClick={() => {
              setSelectedShop(record);
              setIsModalOpen(true);
            }}
          >
            Xem hồ sơ
          </Button>
          <Button 
            type="primary" 
            icon={<CheckCircleOutlined />} 
            className="bg-green-500 hover:bg-green-600 border-none"
            onClick={() => message.success('Đã phê duyệt gian hàng!')}
          >
            Duyệt
          </Button>
          <Button 
            danger 
            icon={<CloseCircleOutlined />}
            onClick={() => message.error('Đã từ chối yêu cầu!')}
          >
            Từ chối
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Title level={2} className="!m-0 font-black text-slate-800">Phê duyệt gian hàng</Title>
        <Text type="secondary">Thẩm định hồ sơ và cấp phép kinh doanh cho các chủ shop mới</Text>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Table
          columns={columns}
          dataSource={mockPendingShops}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        title={<span className="text-xl font-bold flex items-center gap-2"><FileSearchOutlined /> Chi tiết hồ sơ gian hàng</span>}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setIsModalOpen(false)}>Đóng</Button>,
          <Button key="reject" danger onClick={() => setIsModalOpen(false)}>Từ chối yêu cầu</Button>,
          <Button key="approve" type="primary" onClick={() => setIsModalOpen(false)}>Phê duyệt ngay</Button>,
        ]}
        width={800}
        className="rounded-2xl overflow-hidden"
      >
        {selectedShop && (
          <div className="py-4 space-y-6">
            <div className="flex items-center gap-4 bg-slate-50 p-6 rounded-2xl">
              <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center">
                <ShopOutlined className="text-white text-3xl" />
              </div>
              <div>
                <Title level={3} className="!m-0">{selectedShop.shopName}</Title>
                <Tag color="blue">{selectedShop.category}</Tag>
              </div>
            </div>

            <Descriptions title="Thông tin cơ bản" bordered column={2} className="bg-white">
              <Descriptions.Item label="Chủ sở hữu">{selectedShop.ownerName}</Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">{selectedShop.phone}</Descriptions.Item>
              <Descriptions.Item label="Email" span={2}>{selectedShop.email}</Descriptions.Item>
              <Descriptions.Item label="Mã số thuế">{selectedShop.taxCode}</Descriptions.Item>
              <Descriptions.Item label="Ngày đăng ký">{selectedShop.createdAt}</Descriptions.Item>
              <Descriptions.Item label="Địa chỉ kinh doanh" span={2}>{selectedShop.address}</Descriptions.Item>
            </Descriptions>

            <div className="space-y-3">
              <Text strong className="text-lg">Tài liệu đính kèm (CCCD/Giấy phép KD)</Text>
              <div className="grid grid-cols-2 gap-4">
                <div className="aspect-video bg-slate-100 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-200">
                  <Text type="secondary">Mặt trước CCCD</Text>
                </div>
                <div className="aspect-video bg-slate-100 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-200">
                  <Text type="secondary">Mặt sau CCCD</Text>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ShopApprovalPage;
