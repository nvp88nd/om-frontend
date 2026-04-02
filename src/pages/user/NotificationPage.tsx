import {
  Badge,
  Button,
  Card,
  List,
  Tabs,
  Typography,
  message,
} from 'antd';
import {
  BellOutlined,
  InfoCircleOutlined,
  ShoppingCartOutlined,
  TagOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { notificationApi } from '@/services';
import type { Notification } from '@/interfaces/notification.interface';

const { Title, Text } = Typography;

const NotificationPage = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await notificationApi.getNotifications({ page: 1, limit: 100 });
      setNotifications(data.items ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách thông báo');
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const tabs = [
    { key: 'all', label: 'Tất cả' },
    { key: '1', label: 'Đơn hàng' },
    { key: '2', label: 'Khuyến mãi' },
    { key: '3', label: 'Hệ thống' },
    { key: '4', label: 'Chat' },
  ];

  const getIcon = (type: number) => {
    if (type === 1) {
      return <div className="w-10 h-10 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center"><ShoppingCartOutlined /></div>;
    }
    if (type === 2) {
      return <div className="w-10 h-10 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center"><TagOutlined /></div>;
    }
    return <div className="w-10 h-10 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center"><InfoCircleOutlined /></div>;
  };

  const filteredNotifications = useMemo(() => {
    if (activeTab === 'all') return notifications;
    return notifications.filter((item) => String(item.type) === activeTab);
  }, [notifications, activeTab]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, is_read: true } : item)));
    } catch (error: any) {
      message.error(error.message || 'Không thể đánh dấu đã đọc');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true })));
      message.success('Đã đánh dấu tất cả thông báo là đã đọc');
    } catch (error: any) {
      message.error(error.message || 'Không thể cập nhật thông báo');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <Title level={3} className="!m-0 font-black flex items-center gap-2">
          <BellOutlined /> Thông báo của tôi
        </Title>
        <Button type="link" onClick={handleMarkAllAsRead}>Đánh dấu tất cả đã đọc</Button>
      </div>

      <Card className="rounded-2xl border-none shadow-sm overflow-hidden p-0">
        <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} className="px-6 border-b border-slate-100" />
        <List
          loading={isLoading}
          itemLayout="horizontal"
          dataSource={filteredNotifications}
          locale={{ emptyText: 'Chưa có thông báo nào' }}
          className="notification-list"
          renderItem={(item) => {
            const isRead = item.is_read === true || Number(item.is_read) === 1;
            const created = item.created_at || item.createdAt;
            return (
              <List.Item
                className={`px-6 cursor-pointer hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-none ${!isRead ? 'bg-orange-50/30' : ''}`}
                onClick={() => {
                  if (!isRead) {
                    handleMarkAsRead(item.id);
                  }
                }}
              >
                <List.Item.Meta
                  avatar={getIcon(Number(item.type))}
                  title={
                    <div className="flex justify-between items-start gap-3">
                      <Text strong className={!isRead ? 'text-slate-900' : 'text-slate-600'}>{item.title}</Text>
                      {!isRead && <Badge status="processing" color="orange" />}
                    </div>
                  }
                  description={
                    <div className="flex flex-col gap-1">
                      <Text className="text-sm line-clamp-2">{item.content}</Text>
                      <Text type="secondary" className="text-xs">{created ? new Date(created).toLocaleString('vi-VN') : '-'}</Text>
                    </div>
                  }
                />
              </List.Item>
            );
          }}
        />
      </Card>
    </div>
  );
};

export default NotificationPage;