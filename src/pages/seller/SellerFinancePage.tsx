import {
  BankOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  HistoryOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  InputNumber,
  Modal,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderApi, shopApi } from '@/services';
import type { ShopOrder } from '@/interfaces/order.interface';
import type { Withdrawal } from '@/interfaces/shop.interface';

const { Title, Text } = Typography;

type TransactionRow = {
  key: string;
  type: 'AVAILABLE' | 'PENDING';
  amount: number;
  desc: string;
  date: string;
};

const withdrawalStatusMeta = (status: number) => {
  if (status === 0) return { color: 'orange', text: 'Pending', icon: <ClockCircleOutlined /> };
  if (status === 1) return { color: 'green', text: 'Approved', icon: <CheckCircleOutlined /> };
  return { color: 'red', text: 'Rejected', icon: null };
};

const SellerFinancePage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [walletResp, ordersResp, withdrawalsResp] = await Promise.all([
        shopApi.getWallet(),
        orderApi.getShopOrders(),
        shopApi.getWithdrawals(),
      ]);

      setWalletBalance(Number(walletResp?.balance || 0));
      setOrders(ordersResp ?? []);
      setWithdrawals(withdrawalsResp ?? []);
    } catch (error: any) {
      message.error(error.message || 'Unable to fetch seller finance data');
      setWalletBalance(0);
      setOrders([]);
      setWithdrawals([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRequestWithdrawal = async () => {
    if (!withdrawAmount || withdrawAmount <= 0) {
      message.warning('Please enter a valid withdrawal amount');
      return;
    }

    setIsSubmittingWithdrawal(true);
    try {
      await shopApi.createWithdrawal({ amount: withdrawAmount });
      message.success('Withdrawal request submitted successfully');
      setWithdrawAmount(0);
      setIsWithdrawModalOpen(false);
      await fetchData();
    } catch (error: any) {
      message.error(error.message || 'Failed to create withdrawal request');
    } finally {
      setIsSubmittingWithdrawal(false);
    }
  };

  const summary = useMemo(() => {
    const available = orders.reduce((sum, order) => {
      const status = String(order.status).toUpperCase();
      if (status === '3' || status === 'COMPLETED' || status === 'DELIVERED') {
        return sum + Number(order.subtotal || 0);
      }
      return sum;
    }, 0);

    const pending = orders.reduce((sum, order) => {
      const status = String(order.status).toUpperCase();
      if (
        status === '0' ||
        status === '1' ||
        status === '2' ||
        status === 'PENDING' ||
        status === 'PROCESSING' ||
        status === 'SHIPPED' ||
        status === 'SHIPPING'
      ) {
        return sum + Number(order.subtotal || 0);
      }
      return sum;
    }, 0);

    return { available, pending };
  }, [orders]);

  const transactions = useMemo<TransactionRow[]>(() => {
    return orders
      .map((order) => {
        const status = String(order.status).toUpperCase();
        const isAvailable = status === '3' || status === 'COMPLETED' || status === 'DELIVERED';

        return {
          key: order.id,
          type: isAvailable ? ('AVAILABLE' as const) : ('PENDING' as const),
          amount: Number(order.subtotal || 0),
          desc: `Order ${order.order?.id || order.id}`,
          date: order.order?.created_at || '',
        };
      })
      .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <Title level={2} className="!m-0 font-black">Finance & Shop Wallet</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchData} className="rounded-xl" loading={isLoading}>
            Refresh
          </Button>
          <Button
            type="primary"
            icon={<BankOutlined />}
            size="large"
            className="rounded-xl shadow-md"
            onClick={() => setIsWithdrawModalOpen(true)}
          >
            Request Withdrawal
          </Button>
        </Space>
      </div>

      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm bg-primary text-white p-4" loading={isLoading}>
            <Statistic
              title={<span className="text-white/70">Current wallet balance</span>}
              value={walletBalance}
              valueStyle={{ color: 'white', fontWeight: 900, fontSize: 32 }}
              suffix="đ"
            />
            <Text className="text-white/60 text-xs">Data from seller wallet API</Text>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm p-4" loading={isLoading}>
            <Statistic
              title="Pending reconciliation"
              value={summary.pending}
              valueStyle={{ fontWeight: 800 }}
              suffix="đ"
              prefix={<HistoryOutlined />}
            />
            <Text type="secondary" className="text-xs">Order value not yet completed</Text>
          </Card>
        </Col>
      </Row>

      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4" loading={isLoading}>
            <Text type="secondary" className="block mb-1">Recognized revenue</Text>
            <Title level={4} className="!m-0 text-green-600">{summary.available.toLocaleString('vi-VN')} đ</Title>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4" loading={isLoading}>
            <Text type="secondary" className="block mb-1">Total shop orders</Text>
            <Title level={4} className="!m-0">{orders.length}</Title>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Transaction history</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
        <Table
          dataSource={transactions}
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: 'No transaction history yet' }}
          columns={[
            {
              title: 'Time',
              dataIndex: 'date',
              key: 'date',
              render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
            },
            { title: 'Description', dataIndex: 'desc', key: 'desc' },
            {
              title: 'Amount',
              dataIndex: 'amount',
              key: 'amount',
              render: (value: number, record: TransactionRow) => (
                <Text strong className={record.type === 'AVAILABLE' ? 'text-green-500' : 'text-orange-500'}>
                  + {value.toLocaleString('vi-VN')} đ
                </Text>
              ),
            },
            {
              title: 'Type',
              dataIndex: 'type',
              key: 'type',
              render: (type: TransactionRow['type']) => (
                <Tag color={type === 'AVAILABLE' ? 'green' : 'orange'}>
                  {type === 'AVAILABLE' ? 'Available' : 'Pending'}
                </Tag>
              ),
            },
          ]}
        />
      </Card>

      <Card title={<span className="font-bold">Withdrawal requests</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
        <Table
          rowKey="id"
          dataSource={withdrawals}
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: 'No withdrawal requests yet' }}
          columns={[
            { title: 'ID', dataIndex: 'id', key: 'id' },
            {
              title: 'Amount',
              dataIndex: 'amount',
              key: 'amount',
              render: (value: number) => `${Number(value).toLocaleString('vi-VN')} đ`,
            },
            {
              title: 'Status',
              key: 'status',
              render: (_: unknown, record: Withdrawal) => {
                const meta = withdrawalStatusMeta(Number(record.status));
                return (
                  <Tag color={meta.color} icon={meta.icon || undefined}>
                    {meta.text}
                  </Tag>
                );
              },
            },
            {
              title: 'Created at',
              dataIndex: 'created_at',
              key: 'created_at',
              render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
            },
          ]}
        />
      </Card>

      <Modal
        title="Request Withdrawal"
        open={isWithdrawModalOpen}
        onCancel={() => setIsWithdrawModalOpen(false)}
        onOk={handleRequestWithdrawal}
        confirmLoading={isSubmittingWithdrawal}
        okText="Submit"
        cancelText="Cancel"
      >
        <div className="space-y-3">
          <Text type="secondary">Available balance: {walletBalance.toLocaleString('vi-VN')} đ</Text>
          <InputNumber<number>
            className="w-full"
            min={1}
            value={withdrawAmount}
            onChange={(value) => setWithdrawAmount(Number(value || 0))}
            formatter={(value) => `${value || 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => Number((value || '').replace(/,/g, '')) || 0}
          />
        </div>
      </Modal>
    </div>
  );
};

export default SellerFinancePage;
