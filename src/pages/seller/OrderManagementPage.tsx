import {
    CarOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    EyeOutlined,
    PrinterOutlined,
    ReloadOutlined,
    SearchOutlined,
} from '@ant-design/icons';
import {
    Avatar,
    Button,
    Card,
    Descriptions,
    Divider,
    Drawer,
    Input,
    List,
    Popconfirm,
    Space,
    Table,
    Tabs,
    Tag,
    Tooltip,
    Typography,
    message,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderApi } from '@/services';
import type { ShopOrder } from '@/interfaces/order.interface';
import { canTransitionShopOrder, formatCurrencyVND, getSellerOrderStatusMeta } from '@/utils/seller';

const { Title, Text } = Typography;

const tabs = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'PENDING', label: 'Chờ xác nhận' },
    { key: 'PROCESSING', label: 'Chờ lấy hàng' },
    { key: 'SHIPPED', label: 'Đang giao' },
    { key: 'DELIVERED', label: 'Đã giao' },
    { key: 'CANCELLED', label: 'Đã hủy' },
];

type RowData = {
    key: string;
    id: string;
    orderShopId: string;
    customer: { name: string; avatar?: string };
    total: number;
    paymentMethod: string;
    status: string;
    statusColor: string;
    statusText: string;
    createdAt: string;
    itemsCount: number;
    raw: ShopOrder;
};

const OrderManagementPage = () => {
    const [shopOrders, setShopOrders] = useState<ShopOrder[]>([]);
    const [activeTab, setActiveTab] = useState('ALL');
    const [search, setSearch] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<ShopOrder | null>(null);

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

    const handleUpdateStatus = async (
        orderShopId: string,
        currentStatus: string | number,
        nextStatus: 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED',
    ) => {
        if (!canTransitionShopOrder(currentStatus, nextStatus)) {
            message.warning('Không thể cập nhật trạng thái này từ trạng thái hiện tại');
            return;
        }

        try {
            await orderApi.updateOrderStatus(orderShopId, nextStatus);
            message.success('Cập nhật trạng thái thành công');
            await fetchOrders();
        } catch (error: any) {
            message.error(error.message || 'Cập nhật trạng thái thất bại');
        }
    };

    const rows = useMemo<RowData[]>(() => {
        const mapped = shopOrders.map((shopOrder) => {
            const statusInfo = getSellerOrderStatusMeta(shopOrder.status);
            const customerName = shopOrder.order?.user?.full_name || shopOrder.order?.user?.email || 'Khách hàng';

            return {
                key: shopOrder.id,
                id: shopOrder.order?.id || shopOrder.id,
                orderShopId: shopOrder.id,
                customer: { name: customerName, avatar: '' },
                total: Number(shopOrder.subtotal || 0),
                paymentMethod: shopOrder.order?.payment_method || '-',
                status: statusInfo.key,
                statusColor: statusInfo.color,
                statusText: statusInfo.text,
                createdAt: shopOrder.order?.created_at ? new Date(shopOrder.order.created_at).toLocaleString('vi-VN') : '-',
                itemsCount: shopOrder.items?.length || 0,
                raw: shopOrder,
            };
        });

        return mapped
            .filter((item) => (activeTab === 'ALL' ? true : item.status === activeTab))
            .filter((item) => {
                if (!search.trim()) return true;
                const text = search.toLowerCase();
                return item.id?.toLowerCase().includes(text) || item.customer.name.toLowerCase().includes(text);
            });
    }, [shopOrders, activeTab, search]);

    const selectedMeta = selectedOrder ? getSellerOrderStatusMeta(selectedOrder.status) : null;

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
            render: (customer: RowData['customer']) => (
                <Space>
                    <Avatar src={customer.avatar}>{customer.name?.[0]}</Avatar>
                    <Text>{customer.name}</Text>
                </Space>
            ),
        },
        {
            title: 'Số SP',
            dataIndex: 'itemsCount',
            key: 'itemsCount',
            render: (value: number) => <Text>{value}</Text>,
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'total',
            key: 'total',
            render: (total: number) => <Text strong>{formatCurrencyVND(total)}</Text>,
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
            render: (_: string, record: RowData) => <Tag color={record.statusColor} className="rounded-full px-3">{record.statusText}</Tag>,
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_: unknown, record: RowData) => (
                <Space size="small">
                    <Tooltip title="Chi tiết">
                        <Button type="text" icon={<EyeOutlined />} onClick={() => setSelectedOrder(record.raw)} />
                    </Tooltip>

                    {canTransitionShopOrder(record.raw.status, 'PROCESSING') && (
                        <Tooltip title="Xác nhận đơn">
                            <Button
                                type="text"
                                icon={<CheckCircleOutlined className="text-green-500" />}
                                onClick={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'PROCESSING')}
                            />
                        </Tooltip>
                    )}

                    {canTransitionShopOrder(record.raw.status, 'SHIPPED') && (
                        <Tooltip title="Bàn giao đơn cho vận chuyển">
                            <Button
                                type="text"
                                icon={<CarOutlined className="text-blue-500" />}
                                onClick={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'SHIPPED')}
                            />
                        </Tooltip>
                    )}

                    {canTransitionShopOrder(record.raw.status, 'DELIVERED') && (
                        <Tooltip title="Xác nhận đã giao">
                            <Button
                                type="text"
                                icon={<CheckCircleOutlined className="text-emerald-600" />}
                                onClick={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'DELIVERED')}
                            />
                        </Tooltip>
                    )}

                    {canTransitionShopOrder(record.raw.status, 'CANCELLED') && (
                        <Popconfirm
                            title="Bạn chắc chắn muốn hủy đơn này?"
                            okText="Hủy đơn"
                            cancelText="Không"
                            onConfirm={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'CANCELLED')}
                        >
                            <Button type="text" icon={<CloseCircleOutlined className="text-red-500" />} />
                        </Popconfirm>
                    )}

                    {/* <Tooltip title="In đơn hàng">
                        <Button type="text" icon={<PrinterOutlined />} onClick={() => window.print()} />
                    </Tooltip> */}
                </Space>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <Title level={2} className="!m-0 font-black">Quản lý đơn hàng</Title>
                    <Text type="secondary">Xử lý và theo dõi trạng thái đơn hàng của bạn theo từng bước vận hành</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={fetchOrders} className="rounded-xl" loading={isLoading}>
                    Làm mới
                </Button>
            </div>

            <Card className="rounded-2xl border-none shadow-sm">
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} className="mb-4" size="large" />

                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <Input
                        placeholder="Tìm theo mã đơn hàng, tên khách hàng..."
                        prefix={<SearchOutlined className="text-slate-400" />}
                        className="max-w-md h-10 rounded-xl"
                        allowClear
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <Table columns={columns as any} dataSource={rows} rowKey="orderShopId" pagination={{ pageSize: 10 }} loading={isLoading} />
            </Card>

            <Drawer
                width={520}
                title="Chi tiết đơn hàng"
                open={!!selectedOrder}
                onClose={() => setSelectedOrder(null)}
                destroyOnClose
            >
                {!selectedOrder ? null : (
                    <div className="space-y-4">
                        <Descriptions bordered size="small" column={1}>
                            <Descriptions.Item label="Mã đơn">
                                <Text strong>{selectedOrder.order?.id || selectedOrder.id}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Khách hàng">
                                {selectedOrder.order?.user?.full_name || selectedOrder.order?.user?.email || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Thanh toán">{selectedOrder.order?.payment_method || '-'}</Descriptions.Item>
                            <Descriptions.Item label="Trạng thái">
                                <Tag color={selectedMeta?.color}>{selectedMeta?.text}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Ngày đặt">
                                {selectedOrder.order?.created_at ? new Date(selectedOrder.order.created_at).toLocaleString('vi-VN') : '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Tạm tính">
                                <Text strong>{formatCurrencyVND(Number(selectedOrder.subtotal || 0))}</Text>
                            </Descriptions.Item>
                        </Descriptions>

                        <Divider className="!my-2" />

                        <Title level={5} className="!mb-2">Danh sách sản phẩm</Title>
                        <List
                            bordered
                            dataSource={selectedOrder.items || []}
                            locale={{ emptyText: 'Không có sản phẩm nào trong đơn' }}
                            renderItem={(item) => (
                                <List.Item>
                                    <div className="w-full flex items-start justify-between gap-4">
                                        <div>
                                            <Text strong>{item.variant?.product?.name || 'Sản phẩm'}</Text>
                                            <div className="text-xs text-slate-500 mt-1">SKU: {item.variant?.sku || '-'}</div>
                                            <div className="text-xs text-slate-500">Số lượng: {item.quantity}</div>
                                        </div>
                                        <Text strong>{formatCurrencyVND(Number(item.subtotal || 0))}</Text>
                                    </div>
                                </List.Item>
                            )}
                        />
                    </div>
                )}
            </Drawer>
        </div>
    );
};

export default OrderManagementPage;
