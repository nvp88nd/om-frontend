import {
  Button,
  Card,
  Divider,
  Empty,
  Space,
  Spin,
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  CarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '@/services';
import type { Order } from '@/interfaces';
import { OrderStatus } from '@/interfaces/order.interface';

const { Title, Text } = Typography;

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

const getStatusTag = (status: OrderStatus | string) => {
  switch (status) {
    case OrderStatus.PENDING:
      return <Tag icon={<ClockCircleOutlined />} color="warning">CH? X�C NH?N</Tag>;
    case OrderStatus.PROCESSING:
      return <Tag icon={<ClockCircleOutlined />} color="processing">�ANG X? L�</Tag>;
    case OrderStatus.SHIPPED:
      return <Tag icon={<CarOutlined />} color="purple">�ANG GIAO H�NG</Tag>;
    case OrderStatus.DELIVERED:
      return <Tag icon={<CheckCircleOutlined />} color="success">HO�N TH�NH</Tag>;
    case OrderStatus.CANCELLED:
      return <Tag icon={<CloseCircleOutlined />} color="error">�� H?Y</Tag>;
    default:
      return <Tag>{String(status)}</Tag>;
  }
};

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('ALL');

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await orderApi.getMyOrders();
      setOrders(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i l?ch s? don h�ng');
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId: string) => {
    try {
      await orderApi.cancelOrder(orderId);
      message.success('�� h?y don h�ng');
      await fetchOrders();
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? h?y don h�ng');
    }
  };

  const filteredOrders = useMemo(
    () => (activeTab === 'ALL' ? orders : orders.filter((order) => order.status === activeTab)),
    [orders, activeTab],
  );

  const OrderItem = ({ order }: { order: Order }) => (
    <Card className="mb-4 rounded-2xl shadow-sm border-slate-100 hover:border-orange-200 transition-all overflow-hidden" bodyStyle={{ padding: 0 }}>
      <div className="flex justify-between items-center p-4 bg-slate-50/50 border-b border-slate-50">
        <Space>
          <Text className="font-bold text-slate-800">M� don: {order.id}</Text>
          <Divider type="vertical" />
          <Text type="secondary" className="text-xs">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</Text>
        </Space>
        <div className="flex items-center gap-3">{getStatusTag(order.status)}</div>
      </div>

      <div className="p-4 space-y-4">
        {order.items.map((item, index) => (
          <div key={item.id || index} className="flex gap-4">
            <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden border border-slate-100 flex-shrink-0">
              <img src={item.product_image || 'https://placehold.co/120x120/png'} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <Title level={5} className="!m-0 !mb-1 text-sm md:text-base line-clamp-1">{item.product_name}</Title>
              <Text type="secondary" className="text-xs block mb-1">Ph�n lo?i: {item.variant_name || 'M?c ??nh'}</Text>
              <Text className="text-xs font-medium">x{item.quantity}</Text>
            </div>
            <div className="text-right">
              <Text className="font-bold text-slate-700">{formatPrice(Number(item.price || 0))}</Text>
            </div>
          </div>
        ))}
      </div>

      <Divider className="m-0 border-slate-50" />
      <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          {order.status === OrderStatus.DELIVERED && (
            <Text className="text-green-600 text-xs flex items-center gap-1 font-medium">
              <CheckCircleOutlined /> �on h�ng d� ???c giao th�nh c�ng
            </Text>
          )}
        </div>
        <div className="flex flex-col items-end gap-4">
          <div className="flex items-center gap-2">
            <Text className="text-slate-500">Th�nh ti?n:</Text>
            <Title level={3} className="!m-0 text-primary !font-black">{formatPrice(Number(order.total_amount || 0))}</Title>
          </div>
          <div className="flex gap-2">
            {order.status === OrderStatus.PENDING && (
              <Button danger className="rounded-lg font-bold" onClick={() => handleCancelOrder(order.id)}>
                H?y don h�ng
              </Button>
            )}
            {order.status === OrderStatus.DELIVERED && (
              <Button type="primary" className="rounded-lg font-bold bg-orange-500 border-none">
                ��nh gi�
              </Button>
            )}
            <Button className="rounded-lg font-bold flex items-center gap-1" href={`/products`}>
              Mua l?i <RightOutlined className="text-[10px]" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );

  return (
    <div>
      <div className="mb-8">
        <Title level={4} className="!mb-1">�on mua</Title>
        <Text type="secondary">Theo d�i v� qu?n l� c�c don h�ng c?a b?n</Text>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        className="order-tabs"
        items={[
          { key: 'ALL', label: 'T?t c?' },
          { key: OrderStatus.PENDING, label: 'Ch? x�c nh?n' },
          { key: OrderStatus.PROCESSING, label: '�ang x? l�' },
          { key: OrderStatus.SHIPPED, label: '�ang giao' },
          { key: OrderStatus.DELIVERED, label: 'Ho�n th�nh' },
          { key: OrderStatus.CANCELLED, label: '�� h?y' },
        ]}
      />

      <div className="mt-6">
        {isLoading ? (
          <div className="py-20 text-center"><Spin size="large" /></div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => <OrderItem key={order.id} order={order} />)
        ) : (
          <Card className="rounded-2xl border-none shadow-sm py-20 text-center">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={<Text type="secondary">Chua c� don h�ng n�o ? tr?ng th�i n�y</Text>}
            >
              <Space>
                <Button type="primary" onClick={() => fetchOrders()} className="mt-4 rounded-lg">
                  T?i l?i
                </Button>
                <Link to="/products">
                  <Button className="mt-4 rounded-lg">Mua s?m ngay</Button>
                </Link>
              </Space>
            </Empty>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;

