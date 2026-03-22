import { Table, Button, Space, Input, Tag, Card, Typography, Avatar, Badge, Dropdown, message } from 'antd';
import { 
  SearchOutlined, 
  MoreOutlined, 
  LockOutlined, 
  UnlockOutlined, 
  UserOutlined,
  FilterOutlined,
  ExportOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const UserManagementPage = () => {
  // Mock data cho danh sách người dùng
  const mockUsers = [
    {
      id: '1',
      fullName: 'Nguyễn Văn A',
      email: 'vana@gmail.com',
      phone: '0901234567',
      role: 'BUYER',
      status: 'ACTIVE',
      createdAt: '2024-01-15',
    },
    {
      id: '2',
      fullName: 'Trần Thị B',
      email: 'thib@gmail.com',
      phone: '0902345678',
      role: 'SELLER',
      status: 'ACTIVE',
      createdAt: '2024-02-10',
    },
    {
      id: '3',
      fullName: 'Lê Văn C',
      email: 'vanc@gmail.com',
      phone: '0903456789',
      role: 'BUYER',
      status: 'LOCKED',
      createdAt: '2024-02-20',
    },
    {
      id: '4',
      fullName: 'Phạm Minh D',
      email: 'minhd@gmail.com',
      phone: '0904567890',
      role: 'ADMIN',
      status: 'ACTIVE',
      createdAt: '2023-12-01',
    },
  ];

  const columns = [
    {
      title: 'Người dùng',
      key: 'user',
      render: (_: any, record: any) => (
        <Space>
          <Avatar icon={<UserOutlined />} className="bg-primary" />
          <div className="flex flex-col">
            <Text strong>{record.fullName}</Text>
            <Text type="secondary" className="text-xs">{record.email}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Vai trò',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => {
        const roleColors: any = { BUYER: 'blue', SELLER: 'purple', ADMIN: 'volcano' };
        return <Tag color={roleColors[role]}>{role}</Tag>;
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge status={status === 'ACTIVE' ? 'success' : 'error'} text={status === 'ACTIVE' ? 'Đang hoạt động' : 'Đã khóa'} />
      ),
    },
    {
      title: 'Ngày tham gia',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Button type="link" size="small">Chi tiết</Button>
          <Dropdown
            menu={{
              items: [
                {
                  key: 'lock',
                  label: record.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản',
                  icon: record.status === 'ACTIVE' ? <LockOutlined /> : <UnlockOutlined />,
                  danger: record.status === 'ACTIVE',
                  onClick: () => message.info('Đã cập nhật trạng thái người dùng')
                },
                {
                  key: 'role',
                  label: 'Thay đổi vai trò',
                  icon: <UserOutlined />,
                },
              ],
            }}
          >
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý người dùng</Title>
          <Text type="secondary">Xem danh sách và quản lý tài khoản trên toàn hệ thống</Text>
        </div>
        <Button icon={<ExportOutlined />} className="rounded-xl font-bold">Xuất dữ liệu</Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Tìm theo tên, email, số điện thoại..."
            prefix={<SearchOutlined className="text-slate-400" />}
            className="max-w-md h-10 rounded-xl"
            allowClear
          />
          <Button icon={<FilterOutlined />} className="h-10 rounded-xl">Bộ lọc nâng cao</Button>
          <div className="flex-1"></div>
          <Space>
            <Button type="link" className="font-bold">Tất cả (4.2k)</Button>
            <Button type="link" className="text-slate-500">Người mua (3.8k)</Button>
            <Button type="link" className="text-slate-500">Người bán (350)</Button>
            <Button type="link" className="text-slate-500">Quản trị (15)</Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={mockUsers}
          rowKey="id"
          pagination={{ pageSize: 10, total: 4200 }}
        />
      </Card>
    </div>
  );
};

export default UserManagementPage;
