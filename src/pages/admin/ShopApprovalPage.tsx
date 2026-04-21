import {
  Badge,
  Button,
  Card,
  Descriptions,
  Input,
  Modal,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ReloadOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { shopApi } from '@/services';
import type { Shop } from '@/interfaces/shop.interface';

const { Title, Text } = Typography;

const getShopStatusMeta = (status: number) => {
  if (status === 0) return { text: 'Chờ phê duyệt', badge: 'processing' as const, color: 'blue' };
  if (status === 1) return { text: 'Đang hoạt động', badge: 'success' as const, color: 'green' };
  if (status === 2) return { text: 'Từ chối', badge: 'error' as const, color: 'red' };
  return { text: 'Đã khóa', badge: 'default' as const, color: 'default' };
};

const ShopApprovalPage = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'ACTIVE' | 'REJECTED' | 'LOCKED'>('PENDING');
  const [search, setSearch] = useState('');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('Không đạt tiêu chí kiểm duyệt gian hàng');
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);

  const fetchShops = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await shopApi.getShops();
      setShops(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách shop');
      setShops([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  const handleUpdateStatus = async (shopId: string, status: number, reason?: string) => {
    setIsActionLoading(true);
    try {
      await shopApi.updateShopStatus(shopId, status, reason);
      message.success(status === 1 ? 'Đã phê duyệt gian hàng' : 'Đã từ chối gian hàng');
      await fetchShops();
      if (selectedShop?.id === shopId) {
        setIsModalOpen(false);
      }
    } catch (error: any) {
      message.error(error.message || 'Cập nhật trạng thái shop thất bại');
    } finally {
      setIsActionLoading(false);
    }
  };

  const filteredShops = useMemo(() => {
    const byTab = shops.filter((shop) => {
      const status = Number(shop.status);
      if (activeTab === 'ALL') return true;
      if (activeTab === 'PENDING') return status === 0;
      if (activeTab === 'ACTIVE') return status === 1;
      if (activeTab === 'REJECTED') return status === 2;
      return status === 3;
    });

    const q = search.trim().toLowerCase();
    if (!q) return byTab;

    return byTab.filter((shop) => {
      const ownerText = `${shop.owner?.full_name || ''} ${shop.owner?.email || ''}`.toLowerCase();
      return shop.name.toLowerCase().includes(q) || shop.slug.toLowerCase().includes(q) || ownerText.includes(q);
    });
  }, [shops, activeTab, search]);

  const openRejectModal = (shop: Shop) => {
    setSelectedShop(shop);
    setRejectReason('Không đạt tiêu chí kiểm duyệt gian hàng');
    setIsRejectModalOpen(true);
  };

  const confirmReject = async () => {
    if (!selectedShop) return;
    const reason = rejectReason.trim();
    if (!reason) {
      message.warning('Vui lòng nhập lý do từ chối');
      return;
    }

    await handleUpdateStatus(selectedShop.id, 2, reason);
    setIsRejectModalOpen(false);
    setSelectedShop(null);
  };

  const columns = [
    {
      title: 'Tên gian hàng',
      dataIndex: 'name',
      key: 'name',
      render: (value: string) => <Text strong className="text-primary">{value}</Text>,
    },
    {
      title: 'Chủ sở hữu',
      key: 'owner',
      render: (_: unknown, record: Shop) => (
        <div className="flex flex-col">
          <Text>{record.owner?.full_name || 'Chưa cập nhật'}</Text>
          <Text type="secondary" className="text-xs">{record.owner?.email || '-'}</Text>
        </div>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => {
        const meta = getShopStatusMeta(Number(status));
        return <Badge status={meta.badge} text={meta.text} />;
      },
    },
    {
      title: 'Ngày gửi yêu cầu',
      key: 'created_at',
      render: (_: unknown, record: Shop) => {
        const created = record.created_at || record.createdAt;
        return created ? new Date(created).toLocaleString('vi-VN') : '-';
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: Shop) => (
        <Space size="middle">
          <Button
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedShop(record);
              setIsModalOpen(true);
            }}
          >
            Xem hồ sơ
          </Button>
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            className="bg-green-500 hover:bg-green-600 border-none"
            loading={isActionLoading}
            onClick={() => handleUpdateStatus(record.id, 1)}
          >
            Duyệt
          </Button>
          <Button
            danger
            icon={<CloseCircleOutlined />}
            loading={isActionLoading}
            onClick={() => openRejectModal(record)}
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
          <Title level={2} className="!m-0 font-black text-slate-800">Phê duyệt gian hàng</Title>
          <Text type="secondary">Thẩm định hồ sơ và cấp quyền bán cho shop mới</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchShops} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as any)}
            items={[
              { key: 'PENDING', label: 'Chờ duyệt' },
              { key: 'ACTIVE', label: 'Đang hoạt động' },
              { key: 'REJECTED', label: 'Từ chối' },
              { key: 'LOCKED', label: 'Đã khóa' },
              { key: 'ALL', label: 'Tất cả' },
            ]}
          />
          <Input.Search
            allowClear
            className="w-full md:w-80"
            placeholder="Tìm theo tên shop, slug, chủ shop"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <Table
          columns={columns as any}
          dataSource={filteredShops}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          loading={isLoading}
          locale={{ emptyText: 'Không có shop phù hợp' }}
        />
      </Card>

      <Modal
        title={
          <span className="text-xl font-bold flex items-center gap-2">
            <ShopOutlined /> Chi tiết hồ sơ gian hàng
          </span>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={
          selectedShop
            ? [
              <Button key="close" onClick={() => setIsModalOpen(false)}>
                Đóng
              </Button>,
              <Button
                key="reject"
                danger
                loading={isActionLoading}
                onClick={() => openRejectModal(selectedShop)}
              >
                Từ chối yêu cầu
              </Button>,
              <Button
                key="approve"
                type="primary"
                loading={isActionLoading}
                onClick={() => handleUpdateStatus(selectedShop.id, 1)}
              >
                Phê duyệt ngay
              </Button>,
            ]
            : undefined
        }
        width={760}
      >
        {selectedShop && (
          <div className="py-2 space-y-5">
            <div className="flex items-center gap-4 bg-slate-50 p-5 rounded-2xl">
              <div className="w-14 h-14 bg-primary rounded-xl flex items-center justify-center">
                <ShopOutlined className="text-white text-2xl" />
              </div>
              <div>
                <Title level={4} className="!m-0">{selectedShop.name}</Title>
                <Tag color={getShopStatusMeta(Number(selectedShop.status)).color}>
                  {getShopStatusMeta(Number(selectedShop.status)).text}
                </Tag>
              </div>
            </div>

            <Descriptions title="Thông tin cơ bản" bordered column={2}>
              <Descriptions.Item label="Chủ sở hữu">{selectedShop.owner?.full_name || '-'}</Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">{selectedShop.owner?.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="Email" span={2}>{selectedShop.owner?.email || '-'}</Descriptions.Item>
              <Descriptions.Item label="Địa chỉ" span={2}>{selectedShop.address || '-'}</Descriptions.Item>
              <Descriptions.Item label="Slug">{selectedShop.slug}</Descriptions.Item>
              <Descriptions.Item label="Ngày tạo">
                {selectedShop.created_at || selectedShop.createdAt
                  ? new Date(selectedShop.created_at || (selectedShop.createdAt as string)).toLocaleString('vi-VN')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Mô tả" span={2}>{selectedShop.description || '-'}</Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>

      <Modal
        title="Lý do từ chối gian hàng"
        open={isRejectModalOpen}
        onCancel={() => setIsRejectModalOpen(false)}
        onOk={confirmReject}
        confirmLoading={isActionLoading}
        okText="Xác nhận từ chối"
        cancelText="Hủy"
      >
        <Input.TextArea
          rows={4}
          value={rejectReason}
          onChange={(event) => setRejectReason(event.target.value)}
          placeholder="Nhập lý do từ chối"
        />
      </Modal>
    </div>
  );
};

export default ShopApprovalPage;