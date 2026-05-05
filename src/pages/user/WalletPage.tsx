import {
  ArrowRightOutlined,
  HistoryOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  WalletOutlined,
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
import { userApi } from '@/services';
import type { UserWallet } from '@/interfaces/user.interface';

const { Title, Text } = Typography;

const WalletPage = () => {
  const [wallet, setWallet] = useState<UserWallet | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false);
  const [topupAmount, setTopupAmount] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchWallet = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await userApi.getWallet({ page: 1, limit: 20 });
      setWallet(data);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải dữ liệu ví');
      setWallet(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  const handleTopup = async () => {
    if (!topupAmount || topupAmount <= 0) {
      message.warning('Vui lòng nhập số tiền nạp hợp lệ');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await userApi.topupWallet({ amount: topupAmount });
      setWallet(response.wallet);
      message.success('Nạp tiền vào ví thành công');
      setTopupAmount(0);
      setIsTopupModalOpen(false);
    } catch (error: any) {
      message.error(error.message || 'Nạp tiền thất bại');
    } finally {
      setIsSubmitting(false);
    }
  };

  const summary = useMemo(() => {
    const transactions = wallet?.transactions ?? [];
    const totalIn = transactions
      .filter((item) => item.type === 'IN')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalOut = transactions
      .filter((item) => item.type === 'OUT')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    return {
      balance: Number(wallet?.balance || 0),
      totalIn,
      totalOut,
      transactions,
    };
  }, [wallet]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <Title level={3} className="!m-0 font-black">Ví OpenMarket</Title>
        <Button
          type="primary"
          icon={<PlusCircleOutlined />}
          size="large"
          className="rounded-xl shadow-md"
          onClick={() => setIsTopupModalOpen(true)}
        >
          Nạp tiền vào ví
        </Button>
      </div>

      <Card
        className="rounded-2xl border-none shadow-sm bg-gradient-to-br from-primary to-orange-400 text-white overflow-hidden relative"
        loading={isLoading}
      >
        <div className="relative z-10 p-4">
          <Statistic
            title={<span className="text-black/80 font-medium">Số dư hiện tại</span>}
            value={summary.balance}
            valueStyle={{ color: 'black', fontWeight: 900, fontSize: 36 }}
            suffix="đ"
          />
          <div className="mt-3">
            <Text className="text-white/80 text-xs">Dữ liệu được bảo mật bởi hệ thống ví OpenMarket</Text>
          </div>
          <WalletOutlined className="absolute right-[-20px] bottom-[-20px] text-[150px] text-white/10 rotate-12" />
        </div>
      </Card>

      <Row gutter={16}>
        <Col span={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4" loading={isLoading}>
            <Text type="secondary" className="block mb-1">Tổng nạp vào</Text>
            <Title level={4} className="!m-0 text-green-600">{summary.totalIn.toLocaleString('vi-VN')} đ</Title>
          </Card>
        </Col>
        <Col span={12}>
          <Card className="rounded-2xl border-none shadow-sm text-center py-4" loading={isLoading}>
            <Text type="secondary" className="block mb-1">Tổng chi tiêu</Text>
            <Title level={4} className="!m-0 text-red-500">{summary.totalOut.toLocaleString('vi-VN')} đ</Title>
          </Card>
        </Col>
      </Row>

      <Card
        title={<span className="font-bold flex items-center gap-2"><HistoryOutlined /> Lịch sử giao dịch</span>}
        className="rounded-2xl border-none shadow-sm"
        loading={isLoading}
      >
        <Table
          rowKey="id"
          dataSource={summary.transactions}
          pagination={false}
          locale={{ emptyText: 'Chưa có giao dịch nào' }}
          columns={[
            {
              title: 'Thời gian',
              dataIndex: 'created_at',
              key: 'created_at',
              render: (value: string) => (
                <Text type="secondary" className="text-xs">{value ? new Date(value).toLocaleString('vi-VN') : '-'}</Text>
              ),
            },
            {
              title: 'Mã tham chiếu',
              dataIndex: 'reference_id',
              key: 'reference_id',
              render: (value: string) => <Text className="text-xs">{value}</Text>,
            },
            {
              title: 'Số tiền',
              dataIndex: 'amount',
              key: 'amount',
              align: 'end' as const,
              render: (value: number, record: any) => (
                <Text strong className={record.type === 'IN' ? 'text-green-500' : 'text-red-500'}>
                  {record.type === 'IN' ? '+' : '-'} {Number(value || 0).toLocaleString('vi-VN')} đ
                </Text>
              ),
            },
            {
              title: 'Loại hình',
              key: 'type',
              align: 'center' as const,
              render: (_: unknown, record: any) => (
                <Tag color={record.type === 'IN' ? 'green' : 'blue'} className="rounded-full">
                  {record.type === 'IN' ? 'Nạp tiền' : 'Thanh toán'}
                </Tag>
              ),
            },
          ]}
        />
        <div className="mt-4 text-center">
          <Button type="link" icon={<ReloadOutlined />} iconPosition="end" onClick={fetchWallet}>
            Làm mới
          </Button>
        </div>
      </Card>

      <Modal
        title="Nạp tiền vào ví"
        open={isTopupModalOpen}
        onCancel={() => setIsTopupModalOpen(false)}
        onOk={handleTopup}
        confirmLoading={isSubmitting}
        okText="Nạp tiền"
        cancelText="Hủy bỏ"
      >
        <div className="space-y-3">
          <Text type="secondary">Nhập số tiền bạn muốn nạp vào ví (VND):</Text>
          <InputNumber<number>
            className="w-full"
            min={1000}
            step={10000}
            value={topupAmount}
            onChange={(value) => setTopupAmount(Number(value || 0))}
            formatter={(value) => `${value || 0}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            parser={(value) => Number((value || '').replace(/,/g, '')) || 0}
          />
        </div>
      </Modal>
    </div>
  );
};

export default WalletPage;