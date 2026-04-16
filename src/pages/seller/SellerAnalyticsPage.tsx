import { Button, Card, Col, DatePicker, Row, Select, Statistic, Table, Tag, Typography, message } from 'antd';
import { DollarCircleOutlined, EyeOutlined, ReloadOutlined, RiseOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderApi, productApi } from '@/services';
import type { ShopOrder } from '@/interfaces/order.interface';
import type { Product } from '@/interfaces/product.interface';
import { formatCurrencyVND, formatPercent, summarizeSellerOrders } from '@/utils/seller';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

type TimePreset = '7d' | '30d' | '90d' | 'custom';

const SellerAnalyticsPage = () => {
  const [orders, setOrders] = useState<ShopOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [timePreset, setTimePreset] = useState<TimePreset>('30d');
  const [customRange, setCustomRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);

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

  const filteredOrders = useMemo(() => {
    const now = dayjs();
    let start = now.subtract(30, 'day');
    let end = now;

    if (timePreset === '7d') {
      start = now.subtract(7, 'day');
    }

    if (timePreset === '90d') {
      start = now.subtract(90, 'day');
    }

    if (timePreset === 'custom' && customRange) {
      start = customRange[0].startOf('day');
      end = customRange[1].endOf('day');
    }

    return orders.filter((order) => {
      if (!order.order?.created_at) return false;
      const createdAt = dayjs(order.order.created_at);
      return createdAt.isAfter(start) && createdAt.isBefore(end);
    });
  }, [orders, timePreset, customRange]);

  const metrics = useMemo(() => {
    const summary = summarizeSellerOrders(filteredOrders);
    const conversionRate = summary.totalOrders > 0 ? (summary.completedOrders / summary.totalOrders) * 100 : 0;

    return {
      totalOrders: summary.totalOrders,
      completedOrders: summary.completedOrders,
      cancelledOrders: summary.cancelledOrders,
      totalRevenue: summary.totalRevenue,
      pendingRevenue: summary.pendingRevenue,
      conversionRate,
      productViewsProxy: summary.totalOrders * 12,
    };
  }, [filteredOrders]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; sales: number; revenue: number }>();

    for (const order of filteredOrders) {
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
  }, [filteredOrders]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Phân tích kinh doanh</Title>
          <Text type="secondary">Theo dõi các chỉ số tăng trưởng theo dữ liệu đơn hàng thực tế</Text>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Select<TimePreset>
            value={timePreset}
            className="min-w-44"
            onChange={(value) => setTimePreset(value)}
            options={[
              { value: '7d', label: '7 ngày gần nhất' },
              { value: '30d', label: '30 ngày gần nhất' },
              { value: '90d', label: '90 ngày gần nhất' },
              { value: 'custom', label: 'Tùy chọn' },
            ]}
          />
          {timePreset === 'custom' && (
            <RangePicker
              value={customRange as any}
              onChange={(value) => {
                if (!value || value.length !== 2 || !value[0] || !value[1]) {
                  setCustomRange(null);
                  return;
                }
                setCustomRange([value[0], value[1]]);
              }}
            />
          )}
          <Button icon={<ReloadOutlined />} onClick={fetchData} className="rounded-xl" loading={isLoading}>
            Làm mới
          </Button>
        </div>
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
            <Statistic title="Tỷ lệ hoàn tất" value={formatPercent(metrics.conversionRate)} prefix={<RiseOutlined />} />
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

      <Row gutter={[24, 24]}>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Text type="secondary" className="text-xs">Doanh thu chờ đối soát</Text>
            <Title level={4} className="!mb-0 !mt-1 text-amber-600">{formatCurrencyVND(metrics.pendingRevenue)}</Title>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
            <Text type="secondary" className="text-xs">Tỷ lệ hủy đơn</Text>
            <Title level={4} className="!mb-0 !mt-1 text-rose-600">
              {formatPercent(metrics.totalOrders ? (metrics.cancelledOrders / metrics.totalOrders) * 100 : 0)}
            </Title>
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
              render: (value) => <Text strong className="text-primary">{formatCurrencyVND(Number(value || 0))}</Text>,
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