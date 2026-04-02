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
      message.error(error.message || 'Không thể tải dữ liệu phân tích');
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
        const productName = item.variant?.product?.name || 'Sản phẩm';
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
          <Title level={2} className="!m-0 font-black">Phân tích kinh doanh</Title>
          <Text type="secondary">Theo dõi các chỉ số tăng trưởng theo dữ liệu đơn hàng thực tế</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchData} className="rounded-xl" loading={isLoading}>
          Làm mới
        </Button>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-primary" loading={isLoading}>
            <Statistic title="Lượt xem shop (ước tính)" value={metrics.productViewsProxy} prefix={<EyeOutlined />} />
            <Text type="secondary" className="text-xs">Dựa trên tương tác đơn hàng</Text>
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-green-500" loading={isLoading}>
            <Statistic title="Đơn hàng" value={metrics.totalOrders} prefix={<ShoppingCartOutlined />} />
            <Text type="success" className="text-xs font-bold">{metrics.completedOrders} đơn hoàn tất</Text>
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-orange-500" loading={isLoading}>
            <Statistic title="Tỷ lệ hoàn tất" value={metrics.conversionRate.toFixed(1)} suffix="%" prefix={<RiseOutlined />} />
            <Text type="secondary" className="text-xs">Theo trạng thái đơn</Text>
          </Card>
        </Col>
        <Col xs={24} md={12} xl={6}>
          <Card className="rounded-2xl border-none shadow-sm p-4 border-l-4 border-l-purple-500" loading={isLoading}>
            <Statistic title="Doanh thu" value={metrics.totalRevenue} prefix={<DollarCircleOutlined />} suffix="đ" />
            <Text type="secondary" className="text-xs">Từ đơn đã hoàn thành</Text>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="font-bold">Top sản phẩm bán chạy</span>} className="rounded-2xl border-none shadow-sm" loading={isLoading}>
        <Table
          dataSource={topProducts}
          pagination={false}
          locale={{ emptyText: products.length === 0 ? 'Chưa có dữ liệu sản phẩm' : 'Chưa có dữ liệu bán hàng' }}
          columns={[
            { title: 'Tên sản phẩm', dataIndex: 'name', key: 'name', render: (value) => <Text strong>{value}</Text> },
            { title: 'Đã bán', dataIndex: 'sales', key: 'sales' },
            {
              title: 'Doanh thu',
              dataIndex: 'revenue',
              key: 'revenue',
              render: (value) => <Text strong className="text-primary">{Number(value).toLocaleString('vi-VN')} đ</Text>,
            },
            {
              title: 'Xu hướng',
              key: 'trend',
              render: (_: unknown, record: any) => (
                <Tag color={record.sales > 0 ? 'green' : 'default'}>{record.sales > 0 ? 'Tăng' : 'Ổn định'}</Tag>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

export default SellerAnalyticsPage;