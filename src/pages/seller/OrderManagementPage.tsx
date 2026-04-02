import { Table, Tabs, Button, Space, Input, Tag, Card, Typography, Avatar, Tooltip, message } from 'antd';
import {
  SearchOutlined,
  EyeOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
  CarOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderApi } from '@/services';
import type { ShopOrder } from '@/interfaces/order.interface';

const { Title, Text } = Typography;

const tabs = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING', label: 'Chờ xác nhận' },
  { key: 'PROCESSING', label: 'Chờ lấy hàng' },
  { key: 'SHIPPED', label: 'Đang giao' },
  { key: 'DELIVERED', label: 'Đã giao' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

const mapStatusLabel = (status: number | string) => {
  const normalized = String(status).toUpperCase();
  if (normalized === '0' || normalized === 'PENDING') return { key: 'PENDING', color: 'orange', text: 'Chờ xác nhận' };
  if (normalized === '1' || normalized === 'PROCESSING') return { key: 'PROCESSING', color: 'blue', text: 'Chờ lấy hàng' };
  if (normalized === '2' || normalized === 'SHIPPING' || normalized === 'SHIPPED') return { key: 'SHIPPED', color: 'purple', text: 'Đang giao' };
  if (normalized === '3' || normalized === 'COMPLETED' || normalized === 'DELIVERED') return { key: 'DELIVERED', color: 'green', text: 'Đã giao' };
  if (normalized === '4' || normalized === 'CANCELLED') return { key: 'CANCELLED', color: 'red', text: 'Đã hủy' };
  return { key: 'ALL', color: 'default', text: normalized };
};

const OrderManagementPage = () => {
  const [shopOrders, setShopOrders] = useState<ShopOrder[]>([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await orderApi.getShopOrders();
      setShopOrders(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải đơn hàng shop');
      setShopOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleUpdateStatus = async (orderShopId: string, status: string) => {
    try {
      await orderApi.updateOrderStatus(orderShopId, status);
      message.success('Cập nhật trạng thái thành công');
      await fetchOrders();
    } catch (error: any) {
      message.error(error.message || 'Cập nhật trạng thái thất bại');
    }
  };

  const rows = useMemo(() => {
    const mapped = shopOrders.map((shopOrder) => {
      const statusInfo = mapStatusLabel(shopOrder.status);
      const customerName =
        shopOrder.order?.user?.full_name ||
        shopOrder.order?.user?.email ||
        'Khách hàng';

      return {
        key: shopOrder.id,
        id: shopOrder.order?.id,
        orderShopId: shopOrder.id,
        customer: { name: customerName, avatar: '' },
        total: Number(shopOrder.subtotal || 0),
        paymentMethod: shopOrder.order?.payment_method || '-',
        status: statusInfo.key,
        statusColor: statusInfo.color,
        statusText: statusInfo.text,
        createdAt: shopOrder.order?.created_at
          ? new Date(shopOrder.order.created_at).toLocaleString('vi-VN')
          : '-',
        itemsCount: shopOrder.items?.length || 0,
      };
    });

    return mapped
      .filter((item) => (activeTab === 'ALL' ? true : item.status === activeTab))
      .filter((item) => {
        if (!search.trim()) return true;
        const text = search.toLowerCase();
        return (
          item.id?.toLowerCase().includes(text) ||
          item.customer.name.toLowerCase().includes(text)
        );
      });
  }, [shopOrders, activeTab, search]);

  const columns = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'id',
      key: 'id',
      render: (text: string) => <Text strong className="text-primary">{text}</Text>,
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customer',
      key: 'customer',
      render: (customer: any) => (
        <Space>
          <Avatar src={customer.avatar}>{customer.name?.[0]}</Avatar>
          <Text>{customer.name}</Text>
        </Space>
      ),
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'total',
      key: 'total',
      render: (total: number) => (
        <Text strong>
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(total)}
        </Text>
      ),
    },
    {
      title: 'Thanh toán',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: (method: string) => <Tag color="blue">{method}</Tag>,
    },
    {
      title: 'Ngày đặt',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'statusText',
      key: 'status',
      render: (_: string, record: any) => {
        return <Tag color={record.statusColor} className="rounded-full px-3">{record.statusText}</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="middle">
          <Tooltip title="Chi tiết">
            <Button type="text" icon={<EyeOutlined />} />
          </Tooltip>
          {record.status === 'PENDING' && (
            <Tooltip title="Xác nhận đơn">
              <Button
                type="text"
                icon={<CheckCircleOutlined className="text-green-500" />}
                onClick={() => handleUpdateStatus(record.orderShopId, 'PROCESSING')}
              />
            </Tooltip>
          )}
          {(record.status === 'PENDING' || record.status === 'PROCESSING') && (
            <Tooltip title="Giao cho vận chuyển">
              <Button
                type="text"
                icon={<CarOutlined className="text-blue-500" />}
                onClick={() => handleUpdateStatus(record.orderShopId, 'SHIPPED')}
              />
            </Tooltip>
          )}
          <Tooltip title="In đơn hàng">
            <Button type="text" icon={<PrinterOutlined />} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý đơn hàng</Title>
          <Text type="secondary">Xử lý và theo dõi trạng thái đơn hàng của bạn</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchOrders} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabs}
          className="mb-4"
          size="large"
        />

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Tìm theo Mã đơn hàng, Tên khách hàng..."
            prefix={<SearchOutlined className="text-slate-400" />}
            className="max-w-md h-10 rounded-xl"
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Table
          columns={columns as any}
          dataSource={rows}
          rowKey="orderShopId"
          pagination={{ pageSize: 10 }}
          loading={isLoading}
        />
      </Card>
    </div>
  );
};

export default OrderManagementPage;