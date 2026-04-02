import {
  BankOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
  TransactionOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Row, Select, Space, Statistic, Table, Tag, Typography, message } from 'antd';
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
  if (status === WITHDRAWAL_STATUS.PENDING) return { color: 'orange', text: 'Pending' };
  if (status === WITHDRAWAL_STATUS.APPROVED) return { color: 'green', text: 'Approved' };
  return { color: 'red', text: 'Rejected' };
};

const AdminFinancePage = () => {
  const [withdrawals, setWithdrawals] = useState<AdminWithdrawal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);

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
      message.error(error.message || 'Unable to fetch withdrawals');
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
      message.success(nextStatus === 1 ? 'Withdrawal approved' : 'Withdrawal rejected');
      await fetchWithdrawals();
    } catch (error: any) {
      message.error(error.message || 'Failed to process withdrawal');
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

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Finance & Reconciliation</Title>
          <Text type="secondary">Manage seller withdrawal requests via admin finance API</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchWithdrawals} className="rounded-xl" loading={isLoading} />
      </div>

      <Row gutter={24}>
        <Col xs={24} md={8}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Statistic title="Total withdrawal amount" value={stats.totalAmount} suffix="đ" prefix={<TransactionOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Statistic title="Pending requests" value={stats.pendingCount} prefix={<BankOutlined />} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Statistic title="Approved requests" value={stats.approvedCount} prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Withdrawal Requests</span>} className="rounded-2xl border-none shadow-sm">
        <div className="mb-4">
          <Select
            allowClear
            placeholder="Filter by status"
            className="w-52"
            value={statusFilter}
            onChange={(value) => {
              setPage(1);
              setStatusFilter(value);
            }}
            options={[
              { label: 'Pending', value: WITHDRAWAL_STATUS.PENDING },
              { label: 'Approved', value: WITHDRAWAL_STATUS.APPROVED },
              { label: 'Rejected', value: WITHDRAWAL_STATUS.REJECTED },
            ]}
          />
        </div>

        <Table
          dataSource={withdrawals}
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
              title: 'Shop',
              key: 'shop',
              render: (_: unknown, record: AdminWithdrawal) => (
                <div className="flex flex-col">
                  <Text strong>{record.shop?.name || '-'}</Text>
                  <Text type="secondary" className="text-xs">{record.shop?.owner?.email || '-'}</Text>
                </div>
              ),
            },
            {
              title: 'Amount',
              dataIndex: 'amount',
              key: 'amount',
              render: (value: number) => <Text strong>{Number(value).toLocaleString('vi-VN')} đ</Text>,
            },
            {
              title: 'Wallet balance',
              dataIndex: 'wallet_balance',
              key: 'wallet_balance',
              render: (value: number | undefined) => `${Number(value || 0).toLocaleString('vi-VN')} đ`,
            },
            {
              title: 'Status',
              key: 'status',
              render: (_: unknown, record: AdminWithdrawal) => {
                const meta = statusMeta(Number(record.status));
                return <Tag color={meta.color}>{meta.text}</Tag>;
              },
            },
            {
              title: 'Requested at',
              dataIndex: 'created_at',
              key: 'created_at',
              render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
            },
            {
              title: 'Actions',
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
                      Approve
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<CloseCircleOutlined />}
                      disabled={!isPending}
                      onClick={() => handleProcess(record.id, WITHDRAWAL_STATUS.REJECTED)}
                    >
                      Reject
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
