import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Modal,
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
  const [roleFilter, setRoleFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLockModalOpen, setIsLockModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [lockReason, setLockReason] = useState('');

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getUsers({
        page,
        limit: 10,
        search: search.trim() || undefined,
        status: statusFilter,
        role: roleFilter,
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
  }, [page, search, statusFilter, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUnlockUser = async (user: AdminUser) => {
    try {
      await adminApi.updateUserStatus(user.id, 1);
      message.success('Mở khóa người dùng thành công');
      await fetchUsers();
    } catch (error: any) {
      message.error(error.message || 'Cập nhật trạng thái người dùng thất bại');
    }
  };

  const openLockModal = (user: AdminUser) => {
    setSelectedUser(user);
    setLockReason('Tai khoan bi khoa boi quan tri vien vi vi pham chinh sach nen tang');
    setIsLockModalOpen(true);
  };

  const handleLockUser = async () => {
    if (!selectedUser) return;

    const reason = lockReason.trim();
    if (!reason) {
      message.warning('Vui long nhap ly do khoa tai khoan');
      return;
    }

    try {
      await adminApi.updateUserStatus(selectedUser.id, 2, reason);
      message.success('Khoa nguoi dung thanh cong');
      setIsLockModalOpen(false);
      setSelectedUser(null);
      await fetchUsers();
    } catch (error: any) {
      message.error(error.message || 'Cap nhat trang thai nguoi dung that bai');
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
      render: (status: number, record: any) => {
        const isActive = Number(status) === 1;
        return (
          <Space direction="vertical" size={0}>
            <Badge status={isActive ? 'success' : 'error'} text={isActive ? 'Hoạt động' : 'Đã khóa'} />
            {!isActive && record.lock_reason ? (
              <Text type="secondary" className="text-xs max-w-52 line-clamp-2">Ly do: {record.lock_reason}</Text>
            ) : null}
          </Space>
        );
      },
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
        Number(record.status) === 1 ? (
          <Button size="small" icon={<LockOutlined />} danger onClick={() => openLockModal(record)}>
            Khóa
          </Button>
        ) : (
          <Button size="small" icon={<UnlockOutlined />} onClick={() => handleUnlockUser(record)}>
            Mở khóa
          </Button>
        )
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
          <Select
            allowClear
            placeholder="Lọc theo role"
            className="w-44"
            value={roleFilter}
            onChange={(value) => {
              setPage(1);
              setRoleFilter(value);
            }}
            options={[
              { label: 'ADMIN', value: 'ADMIN' },
              { label: 'SHOP_OWNER', value: 'SHOP_OWNER' },
              { label: 'USER', value: 'USER' },
            ]}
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

      <Modal
        title="Khóa tài khoản"
        open={isLockModalOpen}
        onCancel={() => setIsLockModalOpen(false)}
        onOk={handleLockUser}
        okText="Xác nhận khóa"
        cancelText="Hủy"
      >
        <Space direction="vertical" className="w-full" size={12}>
          <Text>
            Tài khoản: <Text strong>{selectedUser?.full_name || selectedUser?.email || '-'}</Text>
          </Text>
          <Input.TextArea
            rows={4}
            value={lockReason}
            onChange={(event) => setLockReason(event.target.value)}
            placeholder="Nhập lý do khóa tài khoản"
          />
        </Space>
      </Modal>
    </div>
  );
};

export default UserManagementPage;