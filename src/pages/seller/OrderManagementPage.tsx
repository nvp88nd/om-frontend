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
            message.error(error.message || 'Khong the tai don hang shop');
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
            message.warning('Khong the cap nhat trang thai nay tu trang thai hien tai');
            return;
        }

        try {
            await orderApi.updateOrderStatus(orderShopId, nextStatus);
            message.success('Cap nhat trang thai thanh cong');
            await fetchOrders();
        } catch (error: any) {
            message.error(error.message || 'Cap nhat trang thai that bai');
        }
    };

    const rows = useMemo<RowData[]>(() => {
        const mapped = shopOrders.map((shopOrder) => {
            const statusInfo = getSellerOrderStatusMeta(shopOrder.status);
            const customerName = shopOrder.order?.user?.full_name || shopOrder.order?.user?.email || 'Khach hang';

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
            title: 'Ma don hang',
            dataIndex: 'id',
            key: 'id',
            render: (text: string) => <Text strong className="text-primary">{text}</Text>,
        },
        {
            title: 'Khach hang',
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
            title: 'So SP',
            dataIndex: 'itemsCount',
            key: 'itemsCount',
            render: (value: number) => <Text>{value}</Text>,
        },
        {
            title: 'Tong tien',
            dataIndex: 'total',
            key: 'total',
            render: (total: number) => <Text strong>{formatCurrencyVND(total)}</Text>,
        },
        {
            title: 'Thanh toan',
            dataIndex: 'paymentMethod',
            key: 'paymentMethod',
            render: (method: string) => <Tag color="blue">{method}</Tag>,
        },
        {
            title: 'Ngay dat',
            dataIndex: 'createdAt',
            key: 'createdAt',
        },
        {
            title: 'Trang thai',
            dataIndex: 'statusText',
            key: 'status',
            render: (_: string, record: RowData) => <Tag color={record.statusColor} className="rounded-full px-3">{record.statusText}</Tag>,
        },
        {
            title: 'Thao tac',
            key: 'action',
            render: (_: unknown, record: RowData) => (
                <Space size="small">
                    <Tooltip title="Chi tiet">
                        <Button type="text" icon={<EyeOutlined />} onClick={() => setSelectedOrder(record.raw)} />
                    </Tooltip>

                    {canTransitionShopOrder(record.raw.status, 'PROCESSING') && (
                        <Tooltip title="Xac nhan don">
                            <Button
                                type="text"
                                icon={<CheckCircleOutlined className="text-green-500" />}
                                onClick={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'PROCESSING')}
                            />
                        </Tooltip>
                    )}

                    {canTransitionShopOrder(record.raw.status, 'SHIPPED') && (
                        <Tooltip title="Ban giao don cho van chuyen">
                            <Button
                                type="text"
                                icon={<CarOutlined className="text-blue-500" />}
                                onClick={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'SHIPPED')}
                            />
                        </Tooltip>
                    )}

                    {canTransitionShopOrder(record.raw.status, 'DELIVERED') && (
                        <Tooltip title="Xac nhan da giao">
                            <Button
                                type="text"
                                icon={<CheckCircleOutlined className="text-emerald-600" />}
                                onClick={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'DELIVERED')}
                            />
                        </Tooltip>
                    )}

                    {canTransitionShopOrder(record.raw.status, 'CANCELLED') && (
                        <Popconfirm
                            title="Ban chac chan muon huy don nay?"
                            okText="Huy don"
                            cancelText="Khong"
                            onConfirm={() => handleUpdateStatus(record.orderShopId, record.raw.status, 'CANCELLED')}
                        >
                            <Button type="text" icon={<CloseCircleOutlined className="text-red-500" />} />
                        </Popconfirm>
                    )}

                    <Tooltip title="In don hang">
                        <Button type="text" icon={<PrinterOutlined />} onClick={() => window.print()} />
                    </Tooltip>
                </Space>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <Title level={2} className="!m-0 font-black">Quan ly don hang</Title>
                    <Text type="secondary">Xu ly va theo doi trang thai don hang cua ban theo tung buoc van hanh</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={fetchOrders} className="rounded-xl" loading={isLoading}>
                    Lam moi
                </Button>
            </div>

            <Card className="rounded-2xl border-none shadow-sm">
                <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} className="mb-4" size="large" />

                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <Input
                        placeholder="Tim theo ma don hang, ten khach hang..."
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
                title="Chi tiet don hang"
                open={!!selectedOrder}
                onClose={() => setSelectedOrder(null)}
                destroyOnClose
            >
                {!selectedOrder ? null : (
                    <div className="space-y-4">
                        <Descriptions bordered size="small" column={1}>
                            <Descriptions.Item label="Ma don">
                                <Text strong>{selectedOrder.order?.id || selectedOrder.id}</Text>
                            </Descriptions.Item>
                            <Descriptions.Item label="Khach hang">
                                {selectedOrder.order?.user?.full_name || selectedOrder.order?.user?.email || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Thanh toan">{selectedOrder.order?.payment_method || '-'}</Descriptions.Item>
                            <Descriptions.Item label="Trang thai">
                                <Tag color={selectedMeta?.color}>{selectedMeta?.text}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Ngay dat">
                                {selectedOrder.order?.created_at ? new Date(selectedOrder.order.created_at).toLocaleString('vi-VN') : '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="Tam tinh">
                                <Text strong>{formatCurrencyVND(Number(selectedOrder.subtotal || 0))}</Text>
                            </Descriptions.Item>
                        </Descriptions>

                        <Divider className="!my-2" />

                        <Title level={5} className="!mb-2">Danh sach san pham</Title>
                        <List
                            bordered
                            dataSource={selectedOrder.items || []}
                            locale={{ emptyText: 'Khong co san pham nao trong don' }}
                            renderItem={(item) => (
                                <List.Item>
                                    <div className="w-full flex items-start justify-between gap-4">
                                        <div>
                                            <Text strong>{item.variant?.product?.name || 'San pham'}</Text>
                                            <div className="text-xs text-slate-500 mt-1">SKU: {item.variant?.sku || '-'}</div>
                                            <div className="text-xs text-slate-500">So luong: {item.quantity}</div>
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
