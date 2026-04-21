import {
  BankOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  TransactionOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Input, Row, Select, Space, Statistic, Table, Tag, Typography, message } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi } from '@/services';
import type { AdminWithdrawal } from '@/interfaces/admin.interface';

const { Title, Text } = Typography;

const WITHDRAWAL_STATUS = {
  PENDING: 0,
  APPROVED: 1,
  REJECTED: 2,
} as const;

const statusMeta = (status: number) => {
  if (status === WITHDRAWAL_STATUS.PENDING) return { color: 'orange', text: 'Chờ xử lý' };
  if (status === WITHDRAWAL_STATUS.APPROVED) return { color: 'green', text: 'Đã duyệt' };
  return { color: 'red', text: 'Từ chối' };
};

const AdminFinancePage = () => {
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const [search, setSearch] = useState('');

  const fetchWithdrawals = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getWithdrawals({
        page,
        limit: 10,
        status: statusFilter,
      });
      setWithdrawals(response.items ?? []);
      setTotal(response.total ?? 0);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách yêu cầu rút tiền');
      setWithdrawals([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  const handleProcess = async (withdrawalId: string, nextStatus: number) => {
    try {
      await adminApi.processWithdrawal(withdrawalId, nextStatus);
      message.success(nextStatus === 1 ? 'Đã phê duyệt yêu cầu' : 'Đã từ chối yêu cầu');
      await fetchWithdrawals();
    } catch (error: any) {
      message.error(error.message || 'Xử lý yêu cầu thất bại');
    }
  };

  const stats = useMemo(() => {
    const totalAmount = withdrawals.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const pendingCount = withdrawals.filter((item) => Number(item.status) === WITHDRAWAL_STATUS.PENDING).length;
    const approvedCount = withdrawals.filter((item) => Number(item.status) === WITHDRAWAL_STATUS.APPROVED).length;

    return {
      totalAmount,
      pendingCount,
      approvedCount,
    };
  }, [withdrawals]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return withdrawals;

    return withdrawals.filter((item) => {
      const text = `${item.id} ${item.shop?.name || ''} ${item.shop?.owner?.email || ''}`.toLowerCase();
      return text.includes(q);
    });
  }, [withdrawals, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Tài chính & Đối soát</Title>
          <Text type="secondary">Quản lý các yêu cầu rút tiền từ người bán thông qua hệ thống quản trị</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchWithdrawals} className="rounded-xl" loading={isLoading} />
      </div>

      <Row gutter={24}>
        <Col xs={24} md={8}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Statistic title="Tổng số tiền yêu cầu rút" value={stats.totalAmount} suffix="đ" prefix={<TransactionOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Statistic title="Yêu cầu đang chờ" value={stats.pendingCount} prefix={<BankOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Statistic title="Yêu cầu đã duyệt" value={stats.approvedCount} prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Danh sách yêu cầu rút tiền</span>} className="rounded-2xl border-none shadow-sm">
        <div className="mb-4">
          <Space wrap>
            <Select
              allowClear
              placeholder="Lọc theo trạng thái"
              className="w-52"
              value={statusFilter}
              onChange={(value) => {
                setPage(1);
                setStatusFilter(value);
              }}
              options={[
                { label: 'Chờ xử lý', value: WITHDRAWAL_STATUS.PENDING },
                { label: 'Đã duyệt', value: WITHDRAWAL_STATUS.APPROVED },
                { label: 'Từ chối', value: WITHDRAWAL_STATUS.REJECTED },
              ]}
            />
            <Input.Search
              allowClear
              placeholder="Tìm theo ID, tên shop, email"
              className="w-80"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Space>
        </div>

        <Table
          dataSource={filteredRows}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            total,
            pageSize: 10,
            onChange: (nextPage) => setPage(nextPage),
          }}
          columns={[
            { title: 'ID', dataIndex: 'id', key: 'id' },
            {
              title: 'Gian hàng',
              key: 'shop',
              render: (_: unknown, record: AdminWithdrawal) => (
                <div className="flex flex-col">
                  <Text strong>{record.shop?.name || '-'}</Text>
                  <Text type="secondary" className="text-xs">{record.shop?.owner?.email || '-'}</Text>
                </div>
              ),
            },
            {
              title: 'Số tiền',
              dataIndex: 'amount',
              key: 'amount',
              render: (value: number) => <Text strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0))}</Text>,
            },
            {
              title: 'Số dư ví hiện tại',
              dataIndex: 'wallet_balance',
              key: 'wallet_balance',
              render: (value: number | undefined) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0)),
            },
            {
              title: 'Trạng thái',
              key: 'status',
              render: (_: unknown, record: AdminWithdrawal) => {
                const meta = statusMeta(Number(record.status));
                return <Tag color={meta.color}>{meta.text}</Tag>;
              },
            },
            {
              title: 'Ngày yêu cầu',
              dataIndex: 'created_at',
              key: 'created_at',
              render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
            },
            {
              title: 'Thao tác',
              key: 'action',
              render: (_: unknown, record: AdminWithdrawal) => {
                const isPending = Number(record.status) === WITHDRAWAL_STATUS.PENDING;
                return (
                  <Space>
                    <Button
                      size="small"
                      type="primary"
                      className="bg-green-500 border-none"
                      icon={<CheckCircleOutlined />}
                      disabled={!isPending}
                      onClick={() => handleProcess(record.id, WITHDRAWAL_STATUS.APPROVED)}
                    >
                      Duyệt
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<CloseCircleOutlined />}
                      disabled={!isPending}
                      onClick={() => handleProcess(record.id, WITHDRAWAL_STATUS.REJECTED)}
                    >
                      Từ chối
                    </Button>
                  </Space>
                );
              },
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default AdminFinancePage;