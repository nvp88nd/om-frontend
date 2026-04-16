import type { ShopOrder } from '@/interfaces/order.interface';

export type SellerOrderStatusKey =
    | 'PENDING'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'UNKNOWN';

export type SellerOrderStatusMeta = {
    key: SellerOrderStatusKey;
    text: string;
    color: string;
};

export const normalizeShopOrderStatus = (status: string | number): SellerOrderStatusKey => {
    const normalized = String(status).toUpperCase();

    if (normalized === '0' || normalized === 'PENDING') return 'PENDING';
    if (normalized === '1' || normalized === 'PROCESSING') return 'PROCESSING';
    if (normalized === '2' || normalized === 'SHIPPING' || normalized === 'SHIPPED') return 'SHIPPED';
    if (normalized === '3' || normalized === 'COMPLETED' || normalized === 'DELIVERED') return 'DELIVERED';
    if (normalized === '4' || normalized === 'CANCELLED') return 'CANCELLED';

    return 'UNKNOWN';
};

export const getSellerOrderStatusMeta = (status: string | number): SellerOrderStatusMeta => {
    const key = normalizeShopOrderStatus(status);

    if (key === 'PENDING') return { key, text: 'Chờ xác nhận', color: 'orange' };
    if (key === 'PROCESSING') return { key, text: 'Chờ lấy hàng', color: 'blue' };
    if (key === 'SHIPPED') return { key, text: 'Đang giao', color: 'purple' };
    if (key === 'DELIVERED') return { key, text: 'Đã giao', color: 'green' };
    if (key === 'CANCELLED') return { key, text: 'Đã hủy', color: 'red' };

    return { key: 'UNKNOWN', text: 'Không xác định', color: 'default' };
};

export const canTransitionShopOrder = (
    currentStatus: string | number,
    nextStatus: 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED',
) => {
    const current = normalizeShopOrderStatus(currentStatus);

    if (current === 'PENDING') return ['PROCESSING', 'CANCELLED'].includes(nextStatus);
    if (current === 'PROCESSING') return ['SHIPPED', 'CANCELLED'].includes(nextStatus);
    if (current === 'SHIPPED') return ['DELIVERED'].includes(nextStatus);

    return false;
};

export const formatCurrencyVND = (value: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

export const formatPercent = (value: number, fractionDigits = 1) => `${Number(value || 0).toFixed(fractionDigits)}%`;

export const summarizeSellerOrders = (orders: ShopOrder[]) => {
    return orders.reduce(
        (acc, order) => {
            const status = normalizeShopOrderStatus(order.status);
            const subtotal = Number(order.subtotal || 0);

            acc.totalOrders += 1;

            if (status === 'DELIVERED') {
                acc.completedOrders += 1;
                acc.totalRevenue += subtotal;
            }

            if (status === 'PENDING' || status === 'PROCESSING' || status === 'SHIPPED') {
                acc.pendingRevenue += subtotal;
            }

            if (status === 'CANCELLED') {
                acc.cancelledOrders += 1;
            }

            return acc;
        },
        {
            totalOrders: 0,
            completedOrders: 0,
            cancelledOrders: 0,
            totalRevenue: 0,
            pendingRevenue: 0,
        },
    );
};
