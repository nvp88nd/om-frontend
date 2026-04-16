import { Button, Card, Input, Space, Table, Tabs, Tag, Typography, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderApi } from '@/services';
import type { ReturnRequestSummary } from '@/interfaces/order.interface';
import { ReturnRequestStatus } from '@/interfaces/order.interface';

const { Title, Text } = Typography;

const getStatusMeta = (status: number) => {
    if (status === ReturnRequestStatus.PENDING) return { color: 'orange', text: 'Chờ duyệt' };
    if (status === ReturnRequestStatus.APPROVED) return { color: 'processing', text: 'Đã duyệt' };
    if (status === ReturnRequestStatus.REJECTED) return { color: 'red', text: 'Từ chối' };
    return { color: 'green', text: 'Đã hoàn tiền' };
};

const ReturnRequestManagementPage = () => {
    const [requests, setRequests] = useState<ReturnRequestSummary[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REFUNDED'>('PENDING');
    const [search, setSearch] = useState('');

    const fetchRequests = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await orderApi.getAllReturnRequests();
            setRequests(data ?? []);
        } catch (error: any) {
            message.error(error.message || 'Không thể tải danh sách yêu cầu trả hàng');
            setRequests([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleDecision = async (id: string, decision: 'APPROVED' | 'REJECTED') => {
        try {
            await orderApi.reviewReturnRequest(id, { decision });
            message.success('Cập nhật yêu cầu trả hàng thành công');
            await fetchRequests();
        } catch (error: any) {
            message.error(error.message || 'Không thể xử lý yêu cầu trả hàng');
        }
    };

    const rows = useMemo(
        () => {
            const mapped = requests.map((request) => ({ ...request, statusMeta: getStatusMeta(Number(request.status)) }));

            const byTab = mapped.filter((item) => {
                const status = Number(item.status);
                if (activeTab === 'ALL') return true;
                if (activeTab === 'PENDING') return status === ReturnRequestStatus.PENDING;
                if (activeTab === 'APPROVED') return status === ReturnRequestStatus.APPROVED;
                if (activeTab === 'REJECTED') return status === ReturnRequestStatus.REJECTED;
                return status === ReturnRequestStatus.REFUNDED;
            });

            const q = search.trim().toLowerCase();
            if (!q) return byTab;

            return byTab.filter((item) => {
                const text = `${item.id} ${item.order?.id || ''} ${item.order_item.product_name || ''} ${item.reason || ''}`.toLowerCase();
                return text.includes(q);
            });
        },
        [requests, activeTab, search],
    );

    const columns = [
        {
            title: 'Mã yêu cầu',
            dataIndex: 'id',
            key: 'id',
            render: (value: string) => <Text strong>{value}</Text>,
        },
        {
            title: 'Sản phẩm',
            key: 'product',
            render: (_: unknown, record: ReturnRequestSummary) => (
                <div className="flex flex-col">
                    <Text className="font-medium">{record.order_item.product_name}</Text>
                    <Text type="secondary" className="text-xs">Biến thể: {record.order_item.variant_name || 'Mặc định'}</Text>
                    <Text type="secondary" className="text-xs">Don hang: {record.order?.id || '-'}</Text>
                </div>
            ),
        },
        {
            title: 'Lý do',
            dataIndex: 'reason',
            key: 'reason',
            ellipsis: true,
        },
        {
            title: 'Trạng thái',
            key: 'status',
            render: (_: unknown, record: any) => <Tag color={record.statusMeta.color}>{record.statusMeta.text}</Tag>,
        },
        {
            title: 'Ngày gửi',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (value: string) => (value ? new Date(value).toLocaleString('vi-VN') : '-'),
        },
        {
            title: 'Hoàn tiền',
            key: 'refund',
            render: (_: unknown, record: ReturnRequestSummary) =>
                record.refund ? (
                    <div className="flex flex-col">
                        <Text strong>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(record.refund.amount)}</Text>
                        <Text type="secondary" className="text-xs">{record.refund.refunded_at ? new Date(record.refund.refunded_at).toLocaleString('vi-VN') : '-'}</Text>
                    </div>
                ) : (
                    '-'
                ),
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_: unknown, record: ReturnRequestSummary) => (
                <Space>
                    <Button
                        type="primary"
                        size="small"
                        icon={<CheckCircleOutlined />}
                        className="bg-green-500 border-none"
                        disabled={Number(record.status) !== ReturnRequestStatus.PENDING}
                        onClick={() => handleDecision(record.id, 'APPROVED')}
                    >
                        Duyệt hoàn tiền
                    </Button>
                    <Button
                        danger
                        size="small"
                        icon={<CloseCircleOutlined />}
                        disabled={Number(record.status) !== ReturnRequestStatus.PENDING}
                        onClick={() => handleDecision(record.id, 'REJECTED')}
                    >
                        Từ chối
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <Title level={2} className="!m-0 font-black">Trả hàng & Hoàn tiền</Title>
                    <Text type="secondary">Duyệt các yêu cầu trả hàng và ghi nhận hoàn tiền cho khách hàng</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={fetchRequests} className="rounded-xl" />
            </div>

            <Card className="rounded-2xl border-none shadow-sm">
                <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <Tabs
                        activeKey={activeTab}
                        onChange={(key) => setActiveTab(key as any)}
                        items={[
                            { key: 'PENDING', label: 'Cho duyet' },
                            { key: 'REFUNDED', label: 'Da hoan tien' },
                            { key: 'REJECTED', label: 'Tu choi' },
                            { key: 'ALL', label: 'Tat ca' },
                        ]}
                    />
                    <Input.Search
                        allowClear
                        className="w-full md:w-96"
                        placeholder="Tim theo ma yeu cau, ma don, ten san pham"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <Table
                    columns={columns as any}
                    dataSource={rows}
                    rowKey="id"
                    loading={isLoading}
                    locale={{ emptyText: 'Khong co yeu cau tra hang phu hop' }}
                />
            </Card>
        </div>
    );
};

export default ReturnRequestManagementPage;
