import {
    ArrowLeftOutlined,
    CarOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    CloseCircleOutlined,
    ShoppingOutlined,
} from '@ant-design/icons';
import {
    Button,
    Card,
    Descriptions,
    Divider,
    Empty,
    Result,
    Skeleton,
    Space,
    Tag,
    Typography,
    message,
} from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Order, ReturnRequestSummary } from '@/interfaces';
import { OrderStatus, ReturnRequestStatus } from '@/interfaces/order.interface';
import { orderApi } from '@/services';
import ReturnRequestModal from '@/components/user/ReturnRequestModal';

const { Title, Text } = Typography;

const getFullImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return url;
};

const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

const formatDateTime = (value?: string) => {
    if (!value) {
        return 'N/A';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return 'N/A';
    }

    return date.toLocaleString('vi-VN');
};

const getStatusTag = (status: OrderStatus | string) => {
    switch (status) {
        case OrderStatus.PENDING:
            return <Tag icon={<ClockCircleOutlined />} color="warning">Chờ xác nhận</Tag>;
        case OrderStatus.PROCESSING:
            return <Tag icon={<ClockCircleOutlined />} color="processing">Đang xử lý</Tag>;
        case OrderStatus.SHIPPED:
            return <Tag icon={<CarOutlined />} color="purple">Đang giao hàng</Tag>;
        case OrderStatus.DELIVERED:
            return <Tag icon={<CheckCircleOutlined />} color="success">Hoàn thành</Tag>;
        case OrderStatus.CANCELLED:
            return <Tag icon={<CloseCircleOutlined />} color="error">Đã hủy</Tag>;
        case OrderStatus.REFUNDED:
            return <Tag icon={<CloseCircleOutlined />} color="magenta">Đã hoàn tiền</Tag>;
        default:
            return <Tag>{String(status)}</Tag>;
    }
};

const paymentMethodLabel: Record<string, string> = {
    COD: 'Thanh toán khi nhận hàng (COD)',
    VNPAY: 'VNPAY',
    MOMO: 'MoMo',
    STRIPE: 'Stripe',
    WALLET: 'Ví OpenMarket',
};

const getReturnStatusTag = (status: ReturnRequestStatus | number) => {
    switch (status) {
        case ReturnRequestStatus.PENDING:
            return <Tag color="warning">Chờ duyệt</Tag>;
        case ReturnRequestStatus.APPROVED:
            return <Tag color="processing">Đã duyệt</Tag>;
        case ReturnRequestStatus.REJECTED:
            return <Tag color="error">Từ chối</Tag>;
        case ReturnRequestStatus.REFUNDED:
            return <Tag color="success">Đã hoàn tiền</Tag>;
        default:
            return <Tag>{String(status)}</Tag>;
    }
};

const OrderDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [order, setOrder] = useState<Order | null>(null);
    const [returnRequests, setReturnRequests] = useState<ReturnRequestSummary[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [selectedReturnItem, setSelectedReturnItem] = useState<{ id: string; name: string } | null>(null);

    useEffect(() => {
        if (!id) {
            setHasError(true);
            return;
        }

        const fetchOrder = async () => {
            setIsLoading(true);
            setHasError(false);

            try {
                const [orderData, returnRequestData] = await Promise.all([
                    orderApi.getMyOrderById(id),
                    orderApi.getMyReturnRequestsForOrder(id),
                ]);
                setOrder(orderData);
                setReturnRequests(returnRequestData ?? []);
            } catch (error: any) {
                message.error(error.message || 'Không thể tải chi tiết đơn hàng');
                setOrder(null);
                setReturnRequests([]);
                setHasError(true);
            } finally {
                setIsLoading(false);
            }
        };

        fetchOrder();
    }, [id]);

    const itemTotal = useMemo(() => {
        if (!order) {
            return 0;
        }

        return order.items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    }, [order]);

    const returnRequestByItemId = useMemo(() => {
        return new Map(returnRequests.map((request) => [request.order_item_id, request]));
    }, [returnRequests]);

    const activeReturnRequest = selectedReturnItem
        ? returnRequestByItemId.get(selectedReturnItem.id) ?? null
        : null;

    if (isLoading) {
        return (
            <Card className="rounded-2xl border-slate-100 shadow-sm">
                <Skeleton active paragraph={{ rows: 8 }} />
            </Card>
        );
    }

    if (hasError || !order) {
        return (
            <Result
                status="404"
                title="Không tìm thấy đơn hàng"
                subTitle="Đơn hàng không tồn tại hoặc bạn không có quyền xem đơn này."
                extra={
                    <Space>
                        <Button onClick={() => navigate('/user/orders')}>Quay về danh sách đơn</Button>
                        <Button type="primary" onClick={() => navigate('/products')}>Tiếp tục mua sắm</Button>
                    </Space>
                }
            />
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
                <Space align="center">
                    <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/user/orders')}>
                        Danh sách đơn
                    </Button>
                    <Title level={4} className="!m-0">
                        Chi tiết đơn hàng
                    </Title>
                </Space>
                {getStatusTag(order.status)}
            </div>

            <Card className="rounded-2xl border-slate-100 shadow-sm">
                <Descriptions column={1} size="small" bordered>
                    <Descriptions.Item label="Mã đơn hàng">{order.id}</Descriptions.Item>
                    <Descriptions.Item label="Thời gian đặt">{formatDateTime(order.createdAt)}</Descriptions.Item>
                    <Descriptions.Item label="Phương thức thanh toán">
                        {paymentMethodLabel[order.payment_method] ?? order.payment_method}
                    </Descriptions.Item>
                </Descriptions>
            </Card>

            <Card className="rounded-2xl border-slate-100 shadow-sm" title="Sản phẩm trong đơn">
                <div className="space-y-4">
                    {order.items.map((item, index) => {
                        const lineTotal = Number(item.price) * Number(item.quantity);
                        const returnRequest = returnRequestByItemId.get(item.id);
                        const canRequestReturn = order.status === OrderStatus.DELIVERED && !returnRequest;

                        return (
                            <Card key={item.id || index} className="rounded-xl border-slate-100" bodyStyle={{ padding: 16 }}>
                                <div className="flex gap-4 items-start">
                                    <div className="w-20 h-20 rounded-lg border border-slate-100 overflow-hidden bg-slate-50 flex-shrink-0">
                                        <img
                                            src={getFullImageUrl(item.product_image)}
                                            alt={item.product_name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0 space-y-1">
                                        <Text className="text-base font-semibold block">{item.product_name}</Text>
                                        <Text type="secondary" className="text-xs block">
                                            Phân loại: {item.variant_name || 'Mặc định'}
                                        </Text>
                                        <Text type="secondary" className="text-xs block">
                                            Số lượng: {item.quantity}
                                        </Text>
                                        {returnRequest && (
                                            <Space size={8} wrap className="pt-1">
                                                <Text type="secondary" className="text-xs">Yêu cầu trả hàng:</Text>
                                                {getReturnStatusTag(returnRequest.status)}
                                            </Space>
                                        )}
                                    </div>

                                    <div className="text-right space-y-2">
                                        <Text className="block text-sm">Đơn giá: {formatPrice(Number(item.price))}</Text>
                                        <Text className="block text-base font-bold text-primary">
                                            {formatPrice(lineTotal)}
                                        </Text>
                                        {canRequestReturn && (
                                            <Button
                                                size="small"
                                                danger
                                                onClick={() => {
                                                    setSelectedReturnItem({ id: item.id, name: item.product_name });
                                                    setIsReturnModalOpen(true);
                                                }}
                                            >
                                                Trả hàng / hoàn tiền
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {returnRequest?.refund && (
                                    <div className="mt-3 p-3 rounded-lg bg-green-50 border border-green-100 text-sm">
                                        Hoàn tiền: <span className="font-bold">{formatPrice(Number(returnRequest.refund.amount))}</span>
                                        {returnRequest.refund.refunded_at && (
                                            <span className="text-slate-500"> - {formatDateTime(returnRequest.refund.refunded_at)}</span>
                                        )}
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>

                <Divider />

                <div className="flex justify-end">
                    <Space direction="vertical" size={2} className="text-right w-full max-w-xs">
                        <div className="flex justify-between">
                            <Text type="secondary">Tổng tiền hàng:</Text>
                            <Text>{formatPrice(itemTotal)}</Text>
                        </div>
                        <div className="flex justify-between">
                            <Text type="secondary">Phí vận chuyển:</Text>
                            <Text>{formatPrice(Number(order.shipping_fee || 0))}</Text>
                        </div>
                        {Number(order.discount_amount) > 0 && (
                            <div className="flex justify-between">
                                <Text type="secondary">Giảm giá:</Text>
                                <Text type="danger">- {formatPrice(Number(order.discount_amount))}</Text>
                            </div>
                        )}
                        <Divider className="my-2" />
                        <div className="flex justify-between">
                            <Text className="text-lg font-bold">Thành tiền:</Text>
                            <Text className="text-lg font-bold text-primary">
                                {formatPrice(Number(order.total_amount || 0))}
                            </Text>
                        </div>
                    </Space>
                </div>
            </Card>

            <Card className="rounded-2xl border-slate-100 shadow-sm">
                <Space>
                    <Link to="/products">
                        <Button type="primary" icon={<ShoppingOutlined />}>Mua tiếp</Button>
                    </Link>
                    <Button onClick={() => navigate('/user/orders')}>Quay lại lịch sử đơn hàng</Button>
                </Space>
            </Card>

            <ReturnRequestModal
                visible={isReturnModalOpen}
                onCancel={() => {
                    setIsReturnModalOpen(false);
                    setSelectedReturnItem(null);
                }}
                onSuccess={() => {
                    setIsReturnModalOpen(false);
                    if (id) {
                        orderApi.getMyReturnRequestsForOrder(id).then((data) => setReturnRequests(data ?? [])).catch(() => setReturnRequests([]));
                    }
                }}
                orderItemId={selectedReturnItem?.id || ''}
                productName={selectedReturnItem?.name || 'Sản phẩm'}
            />

            {activeReturnRequest && (
                <Card className="rounded-2xl border-slate-100 shadow-sm" title="Chi tiết yêu cầu trả hàng">
                    <div className="space-y-2 text-sm">
                        <div>Lý do: {activeReturnRequest.reason}</div>
                        <div>Trạng thái: {getReturnStatusTag(activeReturnRequest.status)}</div>
                        <div>Ngày gửi: {formatDateTime(activeReturnRequest.created_at)}</div>
                    </div>
                </Card>
            )}
        </div>
    );
};

export default OrderDetailPage;
