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
  ExclamationCircleOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '@/services';
import type { Order } from '@/interfaces';
import { OrderStatus } from '@/interfaces/order.interface';
import ReviewModal from '@/components/user/ReviewModal';
import ComplaintModal from '@/components/user/ComplaintModal';

const { Title, Text } = Typography;

const getFullImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

const getStatusTag = (status: OrderStatus | string) => {
  switch (status) {
    case OrderStatus.PENDING:
      return <Tag icon={<ClockCircleOutlined />} color="warning">CHỜ XÁC NHẬN</Tag>;
    case OrderStatus.PROCESSING:
      return <Tag icon={<ClockCircleOutlined />} color="processing">ĐANG XỬ LÝ</Tag>;
    case OrderStatus.SHIPPED:
      return <Tag icon={<CarOutlined />} color="purple">ĐANG GIAO HÀNG</Tag>;
    case OrderStatus.DELIVERED:
      return <Tag icon={<CheckCircleOutlined />} color="success">HOÀN THÀNH</Tag>;
    case OrderStatus.CANCELLED:
      return <Tag icon={<CloseCircleOutlined />} color="error">ĐÃ HỦY</Tag>;
    case OrderStatus.REFUNDED:
      return <Tag color="cyan">ĐÃ HOÀN TIỀN</Tag>;
    default:
      return <Tag>{String(status)}</Tag>;
  }
};

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('ALL');

  // Modal states
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [complaintModalVisible, setComplaintModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{ id: string; name: string } | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await orderApi.getMyOrders();
      setOrders(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải lịch sử đơn hàng');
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
      message.success('Đã hủy đơn hàng');
      await fetchOrders();
    } catch (error: any) {
      message.error(error.message || 'Không thể hủy đơn hàng');
    }
  };

  const handleOpenReview = (productId: string, productName: string) => {
    setSelectedProduct({ id: productId, name: productName });
    setReviewModalVisible(true);
  };

  const handleOpenComplaint = (orderId: string) => {
    setSelectedOrder(orderId);
    setComplaintModalVisible(true);
  };

  const filteredOrders = useMemo(
    () => (activeTab === 'ALL' ? orders : orders.filter((order) => order.status === activeTab)),
    [orders, activeTab],
  );

  const OrderItem = ({ order }: { order: Order }) => (
    <Card className="mb-4 rounded-2xl shadow-sm border-slate-100 hover:border-orange-200 transition-all overflow-hidden" bodyStyle={{ padding: 0 }}>
      <div className="flex justify-between items-center p-4 bg-slate-50/50 border-b border-slate-50">
        <Space>
          <Text className="font-bold text-slate-800">Mã đơn: {order.id}</Text>
          <Divider type="vertical" />
          <Text type="secondary" className="text-xs">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</Text>
        </Space>
        <div className="flex items-center gap-3">{getStatusTag(order.status)}</div>
      </div>

      <div className="p-4 space-y-4">
        {order.items.map((item, index) => (
          <div key={item.id || index} className="flex gap-4">
            <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden border border-slate-100 flex-shrink-0">
              <img src={getFullImageUrl(item.product_image)} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <Title level={5} className="!m-0 !mb-1 text-sm md:text-base line-clamp-1">{item.product_name}</Title>
              <Text type="secondary" className="text-xs block mb-1">Phân loại: {item.variant_name || 'Mặc định'}</Text>
              <Text className="text-xs font-medium">x{item.quantity}</Text>
              {order.status === OrderStatus.DELIVERED && item.product_id && !item.is_reviewed && (
                <Button
                  type="link"
                  size="small"
                  className="p-0 h-auto text-primary text-xs font-bold mt-1"
                  onClick={() => handleOpenReview(item.product_id as string, item.product_name)}
                >
                  Đánh giá sản phẩm
                </Button>
              )}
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
              <CheckCircleOutlined /> Đơn hàng đã được giao thành công
            </Text>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <Text className="text-slate-500">Thành tiền:</Text>
            <Title level={3} className="!m-0 text-primary !font-black">{formatPrice(Number(order.total_amount || 0))}</Title>
          </div>
          {Number(order.shipping_fee) > 0 && (
            <Text type="secondary" className="text-[10px]">
              (Bao gồm {formatPrice(Number(order.shipping_fee))} phí vận chuyển)
            </Text>
          )}
        </div>
        <div className="flex gap-2">
          <Link to={`/user/orders/${order.id}`}>
            <Button className="rounded-lg font-bold">Xem chi tiết</Button>
          </Link>
          {order.status === OrderStatus.PENDING && (
            <Button danger className="rounded-lg font-bold" onClick={() => handleCancelOrder(order.id)}>
              Hủy đơn hàng
            </Button>
          )}
          {(order.status === OrderStatus.DELIVERED || order.status === OrderStatus.SHIPPED) && (
            <Button
              icon={<ExclamationCircleOutlined />}
              className="rounded-lg font-bold"
              onClick={() => handleOpenComplaint(order.id)}
            >
              Khiếu nại
            </Button>
          )}
          <Button className="rounded-lg font-bold flex items-center gap-1" href={`/products`}>
            Mua lại <RightOutlined className="text-[10px]" />
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div>
      <div className="mb-8">
        <Title level={4} className="!mb-1">Đơn mua</Title>
        <Text type="secondary">Theo dõi và quản lý các đơn hàng của bạn</Text>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        className="order-tabs"
        items={[
          { key: 'ALL', label: 'Tất cả' },
          { key: OrderStatus.PENDING, label: 'Chờ xác nhận' },
          { key: OrderStatus.PROCESSING, label: 'Đang xử lý' },
          { key: OrderStatus.SHIPPED, label: 'Đang giao' },
          { key: OrderStatus.DELIVERED, label: 'Hoàn thành' },
          { key: OrderStatus.REFUNDED, label: 'Đã hoàn tiền' },
          { key: OrderStatus.CANCELLED, label: 'Đã hủy' },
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
              description={<Text type="secondary">Chưa có đơn hàng nào ở trạng thái này</Text>}
            >
              <Space>
                <Button type="primary" onClick={() => fetchOrders()} className="mt-4 rounded-lg">
                  Tải lại
                </Button>
                <Link to="/products">
                  <Button className="mt-4 rounded-lg">Mua sắm ngay</Button>
                </Link>
              </Space>
            </Empty>
          </Card>
        )}
      </div>

      {/* Modals */}
      {selectedProduct && (
        <ReviewModal
          visible={reviewModalVisible}
          onCancel={() => setReviewModalVisible(false)}
          onSuccess={() => {
            setReviewModalVisible(false);
            fetchOrders();
          }}
          productId={selectedProduct.id}
          productName={selectedProduct.name}
        />
      )}

      {selectedOrder && (
        <ComplaintModal
          visible={complaintModalVisible}
          onCancel={() => setComplaintModalVisible(false)}
          onSuccess={() => {
            setComplaintModalVisible(false);
            fetchOrders();
          }}
          targetId={selectedOrder}
          targetType="shop" // For orders, we complain about the shop
          title="Khiếu nại đơn hàng"
        />
      )}
    </div>
  );
};

export default OrderHistoryPage;
