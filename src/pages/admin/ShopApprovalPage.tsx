import {
  Badge,
  Button,
  Card,
  Descriptions,
  Modal,
  Space,
  Table,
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
  if (status === 0) return { text: 'Ch? ph� duy?t', badge: 'processing' as const, color: 'blue' };
  if (status === 1) return { text: '�ang ho?t d?ng', badge: 'success' as const, color: 'green' };
  if (status === 2) return { text: 'T? ch?i', badge: 'error' as const, color: 'red' };
  return { text: '�� kh�a', badge: 'default' as const, color: 'default' };
};

const ShopApprovalPage = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedShop, setSelectedShop] = useState<Shop | null>(null);

  const fetchShops = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await shopApi.getShops();
      setShops(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i danh s�ch shop');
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
      message.success(status === 1 ? '�� ph� duy?t gian h�ng' : '�� t? ch?i gian h�ng');
      await fetchShops();
      if (selectedShop?.id === shopId) {
        setIsModalOpen(false);
      }
    } catch (error: any) {
      message.error(error.message || 'C?p nh?t tr?ng th�i shop th?t b?i');
    } finally {
      setIsActionLoading(false);
    }
  };

  const pendingShops = useMemo(
    () => shops.filter((shop) => Number(shop.status) === 0),
    [shops],
  );

  const columns = [
    {
      title: 'T�n gian h�ng',
      dataIndex: 'name',
      key: 'name',
      render: (value: string) => <Text strong className="text-primary">{value}</Text>,
    },
    {
      title: 'Ch? s? h?u',
      key: 'owner',
      render: (_: unknown, record: Shop) => (
        <div className="flex flex-col">
          <Text>{record.owner?.full_name || 'Chua c?p nh?t'}</Text>
          <Text type="secondary" className="text-xs">{record.owner?.email || '-'}</Text>
        </div>
      ),
    },
    {
      title: 'Tr?ng th�i',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => {
        const meta = getShopStatusMeta(Number(status));
        return <Badge status={meta.badge} text={meta.text} />;
      },
    },
    {
      title: 'Ng�y g?i y�u c?u',
      key: 'created_at',
      render: (_: unknown, record: Shop) => {
        const created = record.created_at || record.createdAt;
        return created ? new Date(created).toLocaleString('vi-VN') : '-';
      },
    },
    {
      title: 'Thao t�c',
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
            Xem h? so
          </Button>
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            className="bg-green-500 hover:bg-green-600 border-none"
            loading={isActionLoading}
            onClick={() => handleUpdateStatus(record.id, 1)}
          >
            Duy?t
          </Button>
          <Button
            danger
            icon={<CloseCircleOutlined />}
            loading={isActionLoading}
            onClick={() => handleUpdateStatus(record.id, 2, 'Kh�ng d?t ti�u ch� ki?m duy?t')}
          >
            T? ch?i
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title level={2} className="!m-0 font-black text-slate-800">Ph� duy?t gian h�ng</Title>
          <Text type="secondary">Th?m ??nh h? so v� c?p quy?n b�n cho shop m?i</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchShops} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Table
          columns={columns as any}
          dataSource={pendingShops}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          loading={isLoading}
          locale={{ emptyText: 'Kh�ng c� shop n�o ch? duy?t' }}
        />
      </Card>

      <Modal
        title={
          <span className="text-xl font-bold flex items-center gap-2">
            <ShopOutlined /> Chi ti?t h? so gian h�ng
          </span>
        }
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={
          selectedShop
            ? [
                <Button key="close" onClick={() => setIsModalOpen(false)}>
                  ��ng
                </Button>,
                <Button
                  key="reject"
                  danger
                  loading={isActionLoading}
                  onClick={() => handleUpdateStatus(selectedShop.id, 2, 'Kh�ng d?t ti�u ch� ki?m duy?t')}
                >
                  T? ch?i y�u c?u
                </Button>,
                <Button
                  key="approve"
                  type="primary"
                  loading={isActionLoading}
                  onClick={() => handleUpdateStatus(selectedShop.id, 1)}
                >
                  Ph� duy?t ngay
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

            <Descriptions title="Th�ng tin co b?n" bordered column={2}>
              <Descriptions.Item label="Ch? s? h?u">{selectedShop.owner?.full_name || '-'}</Descriptions.Item>
              <Descriptions.Item label="S? di?n tho?i">{selectedShop.owner?.phone || '-'}</Descriptions.Item>
              <Descriptions.Item label="Email" span={2}>{selectedShop.owner?.email || '-'}</Descriptions.Item>
              <Descriptions.Item label="�?a ch?" span={2}>{selectedShop.address || '-'}</Descriptions.Item>
              <Descriptions.Item label="Slug">{selectedShop.slug}</Descriptions.Item>
              <Descriptions.Item label="Ng�y t?o">
                {selectedShop.created_at || selectedShop.createdAt
                  ? new Date(selectedShop.created_at || (selectedShop.createdAt as string)).toLocaleString('vi-VN')
                  : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="M� t?" span={2}>{selectedShop.description || '-'}</Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ShopApprovalPage;

