import { List, Typography, Avatar, Card, Badge, Button, Tabs, Space } from 'antd';
import { 
  BellOutlined, 
  ShoppingCartOutlined, 
  DollarCircleOutlined, 
  TagOutlined, 
  InfoCircleOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const NotificationPage = () => {
  const tabs = [
    { key: 'all', label: 'Tất cả' },
    { key: 'order', label: 'Đơn hàng' },
    { key: 'promo', label: 'Khuyến mãi' },
    { key: 'system', label: 'Hệ thống' },
  ];

  const mockNotifications = [
    {
      id: '1',
      title: 'Đơn hàng #ORD-9921 đã giao thành công',
      desc: 'Sản phẩm "iPhone 15 Pro Max" đã được giao tới bạn. Vui lòng đánh giá sản phẩm để nhận được xu!',
      time: '10 phút trước',
      type: 'order',
      isRead: false,
    },
    {
      id: '2',
      title: 'Voucher 50k dành riêng cho bạn',
      desc: 'Nhập mã OPEM50 để được giảm trực tiếp 50k cho đơn hàng từ 500k. Hạn dùng đến hết hôm nay!',
      time: '1 giờ trước',
      type: 'promo',
      isRead: true,
    },
    {
      id: '3',
      title: 'Bảo trì hệ thống định kỳ',
      desc: 'Hệ thống sẽ bảo trì từ 00:00 đến 02:00 ngày 25/03/2026. Một số tính năng có thể bị gián đoạn.',
      time: '5 giờ trước',
      type: 'system',
      isRead: true,
    },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <div className="w-10 h-10 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center"><ShoppingCartOutlined /></div>;
      case 'promo': return <div className="w-10 h-10 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center"><TagOutlined /></div>;
      default: return <div className="w-10 h-10 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center"><InfoCircleOutlined /></div>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={3} className="!m-0 font-black flex items-center gap-2"><BellOutlined /> Thông báo của tôi</Title>
        <Button type="link">Đánh dấu tất cả đã đọc</Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm overflow-hidden p-0">
        <Tabs items={tabs} className="px-6 border-b border-slate-100" />
        <List
          itemLayout="horizontal"
          dataSource={mockNotifications}
          className="notification-list"
          renderItem={(item) => (
            <List.Item 
              className={`px-6 cursor-pointer hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-none ${!item.isRead ? 'bg-orange-50/30' : ''}`}
            >
              <List.Item.Meta
                avatar={getIcon(item.type)}
                title={
                  <div className="flex justify-between items-start">
                    <Text strong className={!item.isRead ? 'text-slate-900' : 'text-slate-600'}>{item.title}</Text>
                    {!item.isRead && <Badge status="processing" color="orange" />}
                  </div>
                }
                description={
                  <div className="flex flex-col gap-1">
                    <Text className="text-sm line-clamp-2">{item.desc}</Text>
                    <Text type="secondary" className="text-xs">{item.time}</Text>
                  </div>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default NotificationPage;
