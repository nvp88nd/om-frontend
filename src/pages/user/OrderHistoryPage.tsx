import { Typography, Tabs, Card, Tag, Button, Empty, Row, Col, Divider, message, Spin } from 'antd';
import { ShoppingOutlined, CarOutlined, CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined, RightOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { orderApi } from '@/services';
import type { Order } from '@/interfaces';
import { OrderStatus } from '@/interfaces/order.interface';
import { Link } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('ALL');

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const data = await orderApi.getMyOrders();
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders');
      // Mock data for demo if API is empty/fails
      const mockOrders: any[] = [
        {
          id: 'ORD-123456',
          status: OrderStatus.DELIVERED,
          total_amount: 1250000,
          createdAt: new Date().toISOString(),
          items: [
            { id: '1', product_name: 'Giày Thể Thao Sneaker Nam Nữ', variant_name: 'Trắng, 42', quantity: 1, price: 850000, product_image: 'https://picsum.photos/200/200?random=1' },
            { id: '2', product_name: 'Áo Khoác Gió Chống Nước', variant_name: 'Đen, L', quantity: 1, price: 400000, product_image: 'https://picsum.photos/200/200?random=2' }
          ]
        },
        {
          id: 'ORD-789012',
          status: OrderStatus.PENDING,
          total_amount: 450000,
          createdAt: new Date().toISOString(),
          items: [
            { id: '3', product_name: 'Chuột Máy Tính Không Dây', variant_name: 'Xám', quantity: 1, price: 450000, product_image: 'https://picsum.photos/200/200?random=3' }
          ]
        }
      ];
      setOrders(mockOrders);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const getStatusTag = (status: OrderStatus) => {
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
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const filteredOrders = activeTab === 'ALL' 
    ? orders 
    : orders.filter(order => order.status === activeTab);

  const OrderItem = ({ order }: { order: Order }) => (
    <Card className="mb-4 rounded-2xl shadow-sm border-slate-100 hover:border-orange-200 transition-all overflow-hidden" bodyStyle={{ padding: 0 }}>
      {/* Order Header */}
      <div className="flex justify-between items-center p-4 bg-slate-50/50 border-b border-slate-50">
        <Space>
          <Text className="font-bold text-slate-800">Mã đơn: {order.id}</Text>
          <Divider type="vertical" />
          <Text type="secondary" className="text-xs">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</Text>
        </Space>
        <div className="flex items-center gap-3">
          {getStatusTag(order.status)}
        </div>
      </div>

      {/* Order Products */}
      <div className="p-4 space-y-4">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex gap-4">
            <div className="w-20 h-20 rounded-xl bg-slate-100 overflow-hidden border border-slate-100 flex-shrink-0">
              <img src={item.product_image} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <Title level={5} className="!m-0 !mb-1 text-sm md:text-base line-clamp-1">{item.product_name}</Title>
              <Text type="secondary" className="text-xs block mb-1">Phân loại: {item.variant_name || 'Mặc định'}</Text>
              <Text className="text-xs font-medium">x{item.quantity}</Text>
            </div>
            <div className="text-right">
              <Text className="font-bold text-slate-700">{formatPrice(item.price)}</Text>
            </div>
          </div>
        ))}
      </div>

      {/* Order Footer */}
      <Divider className="m-0 border-slate-50" />
      <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          {order.status === OrderStatus.DELIVERED && (
            <Text className="text-green-600 text-xs flex items-center gap-1 font-medium">
              <CheckCircleOutlined /> Đơn hàng đã được giao thành công
            </Text>
          )}
        </div>
        <div className="flex flex-col items-end gap-4">
          <div className="flex items-center gap-2">
            <Text className="text-slate-500">Thành tiền:</Text>
            <Title level={3} className="!m-0 text-primary !font-black">{formatPrice(order.total_amount)}</Title>
          </div>
          <div className="flex gap-2">
            {order.status === OrderStatus.PENDING && (
              <Button danger className="rounded-lg font-bold">Hủy đơn hàng</Button>
            )}
            {order.status === OrderStatus.DELIVERED && (
              <Button type="primary" className="rounded-lg font-bold bg-orange-500 border-none">Đánh giá</Button>
            )}
            <Button className="rounded-lg font-bold flex items-center gap-1">
              Chi tiết <RightOutlined className="text-[10px]" />
            </Button>
          </div>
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
          { key: OrderStatus.CANCELLED, label: 'Đã hủy' },
        ]}
      />

      <div className="mt-6">
        {isLoading ? (
          <div className="py-20 text-center"><Spin size="large" /></div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map(order => <OrderItem key={order.id} order={order} />)
        ) : (
          <Card className="rounded-2xl border-none shadow-sm py-20 text-center">
            <Empty 
              image={Empty.PRESENTED_IMAGE_SIMPLE} 
              description={<Text type="secondary">Chưa có đơn hàng nào ở trạng thái này</Text>} 
            >
              <Button type="primary" onClick={() => fetchOrders()} className="mt-4 rounded-lg">
                Tải lại trang
              </Button>
            </Empty>
          </Card>
        )}
      </div>
    </div>
  );
};

export default OrderHistoryPage;
