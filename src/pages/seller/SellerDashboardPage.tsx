import { Row, Col, Card, Statistic, Typography, Table, Tag, Button, message } from 'antd';
import {
  ArrowUpOutlined,
  SettingOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  DollarCircleOutlined,
  InboxOutlined,
  StarOutlined,
  EyeOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi, productApi, shopApi } from '@/services';
import { formatCurrencyVND, getSellerOrderStatusMeta, summarizeSellerOrders } from '@/utils/seller';

const { Title, Text } = Typography;

const SellerDashboardPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [shopOrders, setShopOrders] = useState<any[]>([]);
  const [productsTotal, setProductsTotal] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const [shopOrdersResp, productsResp, walletResp] = await Promise.all([
        orderApi.getShopOrders(),
        productApi.getMyShopProducts({ page: 1, limit: 1 } as any),
        shopApi.getWallet(),
      ]);

      setShopOrders(shopOrdersResp ?? []);
      setProductsTotal(productsResp.total ?? 0);
      setWalletBalance(Number(walletResp?.balance || 0));
    } catch (error: any) {
      message.error(error.message || 'Không thể tải dữ liệu dashboard seller');
      setShopOrders([]);
      setProductsTotal(0);
      setWalletBalance(0);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = useMemo(() => {
    const summary = summarizeSellerOrders(shopOrders);

    return [
      {
        title: 'Tổng doanh thu',
        value: summary.totalRevenue,
        prefix: <DollarCircleOutlined />,
        suffix: 'VND',
      },
      {
        title: 'Đơn hàng mới',
        value: shopOrders.filter((orderShop) => getSellerOrderStatusMeta(orderShop.status).key === 'PENDING').length,
        prefix: <ShoppingCartOutlined />,
      },
      {
        title: 'Sản phẩm đang bán',
        value: productsTotal,
        prefix: <InboxOutlined />,
      },
      {
        title: 'Số dư ví shop',
        value: walletBalance,
        prefix: <StarOutlined />,
        suffix: 'VND',
      },
    ];
  }, [shopOrders, productsTotal, walletBalance]);

  const orderStatusOverview = useMemo(() => {
    const counters = {
      PENDING: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };

    for (const order of shopOrders) {
      const key = getSellerOrderStatusMeta(order.status).key;
      if (key in counters) {
        counters[key as keyof typeof counters] += 1;
      }
    }

    return [
      { label: 'Chờ xác nhận', color: 'orange', value: counters.PENDING },
      { label: 'Chờ lấy hàng', color: 'blue', value: counters.PROCESSING },
      { label: 'Đang giao', color: 'purple', value: counters.SHIPPED },
      { label: 'Đã giao', color: 'green', value: counters.DELIVERED },
      { label: 'Đã hủy', color: 'red', value: counters.CANCELLED },
    ];
  }, [shopOrders]);

  const recentOrders = useMemo(
    () =>
      shopOrders.slice(0, 5).map((orderShop) => ({
        key: orderShop.id,
        id: orderShop.order?.id,
        customer:
          orderShop.order?.user?.full_name ||
          orderShop.order?.user?.email ||
          'Khách hàng',
        date: orderShop.order?.created_at
          ? new Date(orderShop.order.created_at).toLocaleDateString('vi-VN')
          : '-',
        total: Number(orderShop.subtotal || 0),
        status: getSellerOrderStatusMeta(orderShop.status),
      })),
    [shopOrders],
  );

  const columns = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => <span className="font-bold text-primary">{text}</span>,
    },
    { title: 'Khách hàng', dataIndex: 'customer', key: 'customer' },
    { title: 'Ngày đặt', dataIndex: 'date', key: 'date' },
    {
      title: 'Tổng tiền',
      dataIndex: 'total',
      key: 'total',
      render: (value: number) => (
        <span className="font-bold">{formatCurrencyVND(value)}</span>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: any) => <Tag color={status.color}>{status.text}</Tag>,
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: { id: string }) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate('/seller-center/orders')}
        >
          Mở đơn {record.id}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <Title level={2} className="!m-0 font-black">Tổng quan kinh doanh</Title>
          <Text type="secondary">Theo dõi hiệu quả bán hàng của bạn</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchDashboard} className="rounded-xl" />
      </div>

      <Row gutter={[24, 24]}>
        {stats.map((stat, idx) => (
          <Col key={idx} xs={24} sm={12} lg={6}>
            <Card className="rounded-2xl border-none shadow-sm overflow-hidden group hover:shadow-md transition-all" loading={isLoading}>
              <Statistic
                title={<span className="text-slate-500 font-medium uppercase tracking-wider text-xs">{stat.title}</span>}
                value={stat.value}
                prefix={<span className="text-primary mr-2">{stat.prefix}</span>}
                suffix={stat.suffix}
                valueStyle={{ fontWeight: 900, color: '#1e293b' }}
              />
              <div className="mt-4 flex items-center gap-2">
                <Tag color="success" className="border-none font-bold rounded-md">
                  <ArrowUpOutlined /> LIVE
                </Tag>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} xl={16}>
          <Card
            title={<span className="font-bold">Đơn hàng gần đây</span>}
            extra={<Button type="link" onClick={() => navigate('/seller-center/orders')}>Xem tất cả</Button>}
            className="rounded-2xl border-none shadow-sm h-full"
          >
            <Table columns={columns as any} dataSource={recentOrders} pagination={false} size="middle" loading={isLoading} />
          </Card>
        </Col>

        <Col xs={24} xl={8}>
          <Card title={<span className="font-bold">Lối tắt nhanh</span>} className="rounded-2xl border-none shadow-sm">
            <div className="grid grid-cols-1 gap-4">
              <Button size="large" block icon={<InboxOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/products/create')}>
                <span>Thêm sản phẩm mới</span>
                <span className="text-slate-300 group-hover:text-primary">➜</span>
              </Button>
              <Button size="large" block icon={<ShoppingCartOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/orders')}>
                <span>Xử lý đơn hàng</span>
                <span className="text-slate-300 group-hover:text-primary">➜</span>
              </Button>
              <Button size="large" block icon={<DollarCircleOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/finance')}>
                <span>Quản lý ví Shop</span>
                <span className="text-slate-300 group-hover:text-primary">➜</span>
              </Button>
              <Button size="large" block icon={<ShopOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/profile')}>
                <span>Cập nhật hồ sơ shop</span>
                <span className="text-slate-300 group-hover:text-primary">➜</span>
              </Button>
              <Button size="large" block icon={<SettingOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/settings')}>
                <span>Thiết lập vận hành</span>
                <span className="text-slate-300 group-hover:text-primary">➜</span>
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Phân bổ trạng thái đơn hàng</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {orderStatusOverview.map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-100 p-4 bg-slate-50">
              <Tag color={item.color} className="mb-2">{item.label}</Tag>
              <div className="text-2xl font-black text-slate-800">{item.value}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default SellerDashboardPage;