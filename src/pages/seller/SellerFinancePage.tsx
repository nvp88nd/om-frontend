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
  if (status === 0) return { color: 'orange', text: 'Chờ xử lý', icon: <ClockCircleOutlined /> };
  if (status === 1) return { color: 'green', text: 'Đã duyệt', icon: <CheckCircleOutlined /> };
  return { color: 'red', text: 'Từ chối', icon: null };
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
      message.error(error.message || 'Không thể tải dữ liệu tài chính shop');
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
      message.warning('Vui lòng nhập số tiền rút hợp lệ');
      return;
    }

    setIsSubmittingWithdrawal(true);
    try {
      await shopApi.createWithdrawal({ amount: withdrawAmount });
      message.success('Gửi yêu cầu rút tiền thành công');
      setWithdrawAmount(0);
      setIsWithdrawModalOpen(false);
      await fetchData();
    } catch (error: any) {
      message.error(error.message || 'Không thể tạo yêu cầu rút tiền');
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
          desc: `Đơn hàng ${order.order?.id || order.id}`,
          date: order.order?.created_at || '',
        };
      })
      .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <Title level={2} className="!m-0 font-black">Tài chính & Ví Shop</Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchData} className="rounded-xl" loading={isLoading}>
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<BankOutlined />}
            size="large"
            className="rounded-xl shadow-md"
            onClick={() => setIsWithdrawModalOpen(true)}
          >
            Yêu cầu rút tiền
          </Button>
        </Space>
      </div>

      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm bg-primary text-white p-4" loading={isLoading}>
            <Statistic
              title={<span className="text-white/70">Số dư ví hiện tại</span>}
              value={walletBalance}
              valueStyle={{ color: 'white', fontWeight: 900, fontSize: 32 }}
              suffix="đ"
            />
            <Text className="text-white/60 text-xs">Dữ liệu từ hệ thống ví người bán</Text>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm p-4" loading={isLoading}>
            <Statistic
              title="Doanh thu đang chờ đối soát"
              value={summary.pending}
              valueStyle={{ fontWeight: 800 }}
              suffix="đ"
              prefix={<HistoryOutlined />}
            />
            <Text type="secondary" className="text-xs">Giá trị các đơn hàng chưa hoàn tất</Text>
          </Card>
        </Col>
      </Row>

      <Row gutter={24}>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4" loading={isLoading}>
            <Text type="secondary" className="block mb-1">Doanh thu đã ghi nhận</Text>
            <Title level={4} className="!m-0 text-green-600">{summary.available.toLocaleString('vi-VN')} đ</Title>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4" loading={isLoading}>
            <Text type="secondary" className="block mb-1">Tổng số đơn hàng shop</Text>
            <Title level={4} className="!m-0">{orders.length}</Title>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Lịch sử giao dịch</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
        <Table
          dataSource={transactions}
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: 'Chưa có lịch sử giao dịch' }}
          columns={[
            {
              title: 'Thời gian',
              dataIndex: 'date',
              key: 'date',
              render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
            },
            { title: 'Mô tả', dataIndex: 'desc', key: 'desc' },
            {
              title: 'Số tiền',
              dataIndex: 'amount',
              key: 'amount',
              render: (value: number, record: TransactionRow) => (
                <Text strong className={record.type === 'AVAILABLE' ? 'text-green-500' : 'text-orange-500'}>
                  + {value.toLocaleString('vi-VN')} đ
                </Text>
              ),
            },
            {
              title: 'Loại',
              dataIndex: 'type',
              key: 'type',
              render: (type: TransactionRow['type']) => (
                <Tag color={type === 'AVAILABLE' ? 'green' : 'orange'}>
                  {type === 'AVAILABLE' ? 'Khả dụng' : 'Đang chờ'}
                </Tag>
              ),
            },
          ]}
        />
      </Card>

      <Card title={<span className="font-bold">Yêu cầu rút tiền</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
        <Table
          rowKey="id"
          dataSource={withdrawals}
          pagination={{ pageSize: 8 }}
          locale={{ emptyText: 'Chưa có yêu cầu rút tiền nào' }}
          columns={[
            { title: 'Mã yêu cầu', dataIndex: 'id', key: 'id' },
            {
              title: 'Số tiền',
              dataIndex: 'amount',
              key: 'amount',
              render: (value: number) => `${Number(value).toLocaleString('vi-VN')} đ`,
            },
            {
              title: 'Trạng thái',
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
              title: 'Ngày tạo',
              dataIndex: 'created_at',
              key: 'created_at',
              render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
            },
          ]}
        />
      </Card>

      <Modal
        title="Yêu cầu rút tiền"
        open={isWithdrawModalOpen}
        onCancel={() => setIsWithdrawModalOpen(false)}
        onOk={handleRequestWithdrawal}
        confirmLoading={isSubmittingWithdrawal}
        okText="Gửi yêu cầu"
        cancelText="Hủy bỏ"
      >
        <div className="space-y-3">
          <Text type="secondary">Số dư khả dụng: {walletBalance.toLocaleString('vi-VN')} đ</Text>
          <InputNumber<number>
            className="w-full"
            min={1}
            placeholder="Nhập số tiền muốn rút"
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