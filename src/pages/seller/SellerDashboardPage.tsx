import { Row, Col, Card, Statistic, Typography, Table, Tag, Button, message } from 'antd';
import {
  ArrowUpOutlined,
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

const { Title, Text } = Typography;

const toStatusLabel = (status: string | number) => {
  const normalized = String(status).toUpperCase();
  if (normalized === '0' || normalized === 'PENDING') return { text: 'PENDING', color: 'orange' };
  if (normalized === '1' || normalized === 'PROCESSING') return { text: 'PROCESSING', color: 'blue' };
  if (normalized === '2' || normalized === 'SHIPPING' || normalized === 'SHIPPED') return { text: 'SHIPPED', color: 'purple' };
  if (normalized === '3' || normalized === 'COMPLETED' || normalized === 'DELIVERED') return { text: 'DELIVERED', color: 'green' };
  if (normalized === '4' || normalized === 'CANCELLED') return { text: 'CANCELLED', color: 'red' };
  return { text: normalized, color: 'default' };
};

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
      message.error(error.message || 'Kh�ng th? t?i d? li?u dashboard seller');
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
    const totalRevenue = shopOrders.reduce((sum, orderShop) => {
      const status = String(orderShop.status);
      if (status === '3' || status.toUpperCase() === 'COMPLETED' || status.toUpperCase() === 'DELIVERED') {
        return sum + Number(orderShop.subtotal || 0);
      }
      return sum;
    }, 0);

    return [
      {
        title: 'T?ng doanh thu',
        value: totalRevenue,
        prefix: <DollarCircleOutlined />,
        suffix: 'VND',
      },
      {
        title: '�on h�ng m?i',
        value: shopOrders.filter((orderShop) => String(orderShop.status) === '0').length,
        prefix: <ShoppingCartOutlined />,
      },
      {
        title: 'S?n ph?m dang b�n',
        value: productsTotal,
        prefix: <InboxOutlined />,
      },
      {
        title: 'S? du v� shop',
        value: walletBalance,
        prefix: <StarOutlined />,
        suffix: 'VND',
      },
    ];
  }, [shopOrders, productsTotal, walletBalance]);

  const recentOrders = useMemo(
    () =>
      shopOrders.slice(0, 5).map((orderShop) => ({
        key: orderShop.id,
        id: orderShop.order?.id,
        customer:
          orderShop.order?.user?.full_name ||
          orderShop.order?.user?.email ||
          'Kh�ch h�ng',
        date: orderShop.order?.created_at
          ? new Date(orderShop.order.created_at).toLocaleDateString('vi-VN')
          : '-',
        total: Number(orderShop.subtotal || 0),
        status: toStatusLabel(orderShop.status),
      })),
    [shopOrders],
  );

  const columns = [
    {
      title: 'M� don h�ng',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => <span className="font-bold text-primary">{text}</span>,
    },
    { title: 'Kh�ch h�ng', dataIndex: 'customer', key: 'customer' },
    { title: 'Ng�y d?t', dataIndex: 'date', key: 'date' },
    {
      title: 'T?ng ti?n',
      dataIndex: 'total',
      key: 'total',
      render: (value: number) => (
        <span className="font-bold">
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)}
        </span>
      ),
    },
    {
      title: 'Tr?ng th�i',
      dataIndex: 'status',
      key: 'status',
      render: (status: any) => <Tag color={status.color}>{status.text}</Tag>,
    },
    {
      title: 'Thao t�c',
      key: 'action',
      render: () => <Button size="small" icon={<EyeOutlined />}>Chi ti?t</Button>,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <Title level={2} className="!m-0 font-black">T?ng quan kinh doanh</Title>
          <Text type="secondary">Theo d�i hi?u qu? b�n h�ng c?a b?n</Text>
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
                  <ArrowUpOutlined /> live
                </Tag>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} xl={16}>
          <Card
            title={<span className="font-bold">�on h�ng g?n d�y</span>}
            extra={<Button type="link" onClick={() => navigate('/seller-center/orders')}>Xem t?t c?</Button>}
            className="rounded-2xl border-none shadow-sm h-full"
          >
            <Table columns={columns as any} dataSource={recentOrders} pagination={false} size="middle" loading={isLoading} />
          </Card>
        </Col>

        <Col xs={24} xl={8}>
          <Card title={<span className="font-bold">L?i t?t nhanh</span>} className="rounded-2xl border-none shadow-sm">
            <div className="grid grid-cols-1 gap-4">
              <Button size="large" block icon={<InboxOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/products/create')}>
                <span>Th�m s?n ph?m m?i</span>
                <span className="text-slate-300 group-hover:text-primary">?</span>
              </Button>
              <Button size="large" block icon={<ShoppingCartOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/orders')}>
                <span>X? l� don h�ng</span>
                <span className="text-slate-300 group-hover:text-primary">?</span>
              </Button>
              <Button size="large" block icon={<DollarCircleOutlined />} className="h-16 text-left flex items-center justify-between rounded-xl group" onClick={() => navigate('/seller-center/finance')}>
                <span>Qu?n l� v� Shop</span>
                <span className="text-slate-300 group-hover:text-primary">?</span>
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default SellerDashboardPage;
