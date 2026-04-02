import { Button, Card, Col, Row, Statistic, Table, Tag, Typography, message } from 'antd';
import { DollarCircleOutlined, EyeOutlined, ReloadOutlined, RiseOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderApi, productApi } from '@/services';
import type { ShopOrder } from '@/interfaces/order.interface';
import type { Product } from '@/interfaces/product.interface';

const { Title, Text } = Typography;

const SellerAnalyticsPage = () => {
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [ordersResp, productsResp] = await Promise.all([
        orderApi.getShopOrders(),
        productApi.getMyShopProducts({ page: 1, limit: 100 }),
      ]);

      setOrders(ordersResp ?? []);
      setProducts(productsResp.items ?? []);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i d? li?u ph�n t�ch');
      setOrders([]);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const metrics = useMemo(() => {
    const totalOrders = orders.length;
    const completedOrders = orders.filter((order) => {
      const status = String(order.status).toUpperCase();
      return status === '3' || status === 'COMPLETED' || status === 'DELIVERED';
    }).length;

    const totalRevenue = orders.reduce((sum, order) => {
      const status = String(order.status).toUpperCase();
      if (status === '3' || status === 'COMPLETED' || status === 'DELIVERED') {
        return sum + Number(order.subtotal || 0);
      }
      return sum;
    }, 0);

    const conversionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

    return {
      totalOrders,
      completedOrders,
      totalRevenue,
      conversionRate,
      productViewsProxy: totalOrders * 12,
    };
  }, [orders]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; sales: number; revenue: number }>();

    for (const order of orders) {
      for (const item of order.items ?? []) {
        const productId = item.variant?.product?.id || item.id;
        const productName = item.variant?.product?.name || 'S?n ph?m';
        const current = map.get(productId) || { name: productName, sales: 0, revenue: 0 };

        current.sales += Number(item.quantity || 0);
        current.revenue += Number(item.subtotal || 0);
        map.set(productId, current);
      }
    }

    return Array.from(map.entries())
      .map(([key, value]) => ({
        key,
        name: value.name,
        sales: value.sales,
        revenue: value.revenue,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Ph�n t�ch kinh doanh</Title>
          <Text type="secondary">Theo d�i c�c ch? s? tang tru?ng theo d? li?u don h�ng th?c t?</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchData} className="rounded-xl" loading={isLoading}>
          L�m m?i
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-primary" loading={isLoading}>
            <Statistic title="Lu?t xem shop (u?c t�nh)" value={metrics.productViewsProxy} prefix={<EyeOutlined />} />
            <Text type="secondary" className="text-xs">D?a tr�n tuong t�c don h�ng</Text>
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-green-500" loading={isLoading}>
            <Statistic title="�on h�ng" value={metrics.totalOrders} prefix={<ShoppingCartOutlined />} />
            <Text type="success" className="text-xs font-bold">{metrics.completedOrders} don ho�n t?t</Text>
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-orange-500" loading={isLoading}>
            <Statistic title="T? l? ho�n t?t" value={metrics.conversionRate.toFixed(1)} suffix="%" prefix={<RiseOutlined />} />
            <Text type="secondary" className="text-xs">Theo tr?ng th�i don</Text>
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-purple-500" loading={isLoading}>
            <Statistic title="Doanh thu" value={metrics.totalRevenue} prefix={<DollarCircleOutlined />} suffix="d" />
            <Text type="secondary" className="text-xs">T? don d� ho�n th�nh</Text>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Top s?n ph?m b�n ch?y</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
        <Table
          dataSource={topProducts}
          pagination={false}
          locale={{ emptyText: products.length === 0 ? 'Chua c� d? li?u s?n ph?m' : 'Chua c� d? li?u b�n h�ng' }}
          columns={[
            { title: 'T�n s?n ph?m', dataIndex: 'name', key: 'name', render: (value) => <Text strong>{value}</Text> },
            { title: '�� b�n', dataIndex: 'sales', key: 'sales' },
            {
              title: 'Doanh thu',
              dataIndex: 'revenue',
              key: 'revenue',
              render: (value) => <Text strong className="text-primary">{Number(value).toLocaleString('vi-VN')} d</Text>,
            },
            {
              title: 'Xu hu?ng',
              key: 'trend',
              render: (_: unknown, record: any) => (
                <Tag color={record.sales > 0 ? 'green' : 'default'}>{record.sales > 0 ? 'Tang' : '?n ??nh'}</Tag>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default SellerAnalyticsPage;

