import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  FilterOutlined,
  LockOutlined,
  ReloadOutlined,
  SearchOutlined,
  ShopOutlined,
  UnlockOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi } from '@/services';
import type { AdminUser } from '@/interfaces/admin.interface';

const { Title, Text } = Typography;

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'volcano',
  SHOP_OWNER: 'purple',
  USER: 'blue',
};

const UserManagementPage = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getUsers({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter,
      });
      setUsers(response.items ?? []);
      setTotal(response.total ?? 0);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách người dùng');
      setUsers([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleUser = async (user: AdminUser) => {
    const nextStatus = Number(user.status) === 1 ? 2 : 1;

    try {
      await adminApi.updateUserStatus(
        user.id,
        nextStatus,
        nextStatus === 1 ? undefined : 'Tài khoản bị khóa bởi quản trị viên',
      );
      message.success(nextStatus === 1 ? 'Mở khóa người dùng thành công' : 'Khóa người dùng thành công');
      await fetchUsers();
    } catch (error: any) {
      message.error(error.message || 'Cập nhật trạng thái người dùng thất bại');
    }
  };

  const rows = useMemo(
    () =>
      users.map((user) => ({
        key: user.id,
        ...user,
        roleCode: user.role?.code || 'USER',
        fullName: user.full_name || 'Chưa đặt tên',
        phone: user.phone || '-',
        firstShop: user.shops?.[0],
      })),
    [users],
  );

  const columns = [
    {
      title: 'Người dùng',
      key: 'user',
      render: (_: unknown, record: any) => (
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
      title: 'Điện thoại',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Vai trò',
      dataIndex: 'roleCode',
      key: 'roleCode',
      render: (roleCode: string) => <Tag color={ROLE_COLORS[roleCode] || 'default'}>{roleCode}</Tag>,
    },
    {
      title: 'Cửa hàng',
      key: 'shop',
      render: (_: unknown, record: any) => (
        <Space>
          <ShopOutlined className="text-primary" />
          <Text>{record.firstShop?.name || '-'}</Text>
        </Space>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <Badge status={Number(status) === 1 ? 'success' : 'error'} text={Number(status) === 1 ? 'Hoạt động' : 'Đã khóa'} />
      ),
    },
    {
      title: 'Ngày tham gia',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (value: string | undefined) => (value ? new Date(value).toLocaleDateString('vi-VN') : '-'),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: any) => (
        <Button
          size="small"
          icon={Number(record.status) === 1 ? <LockOutlined /> : <UnlockOutlined />}
          danger={Number(record.status) === 1}
          onClick={() => handleToggleUser(record)}
        >
          {Number(record.status) === 1 ? 'Khóa' : 'Mở khóa'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý người dùng</Title>
          <Text type="secondary">Quản trị toàn bộ người dùng hệ thống thông qua Admin API</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchUsers} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Tìm theo tên, email, số điện thoại..."
            prefix={<SearchOutlined className="text-slate-400" />}
            className="max-w-md h-10 rounded-xl"
            allowClear
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
          />
          <Select
            allowClear
            placeholder="Lọc trạng thái"
            className="w-44"
            value={statusFilter}
            onChange={(value) => {
              setPage(1);
              setStatusFilter(value);
            }}
            options={[
              { label: 'Hoạt động', value: 1 },
              { label: 'Đã khóa', value: 2 },
            ]}
            suffixIcon={<FilterOutlined />}
          />
        </div>

        <Table
          columns={columns as any}
          dataSource={rows}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            total,
            pageSize: 10,
            onChange: (nextPage) => setPage(nextPage),
          }}
          locale={{ emptyText: 'Không tìm thấy người dùng nào' }}
        />
      </Card>
    </div>
  );
};

export default UserManagementPage;