import { Button, Card, Image, Space, Table, Tag, Tooltip, Typography, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { productApi } from '@/services';
import type { Product } from '@/interfaces/product.interface';

const { Title, Text } = Typography;

const ProductModerationPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchPendingProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await productApi.getProducts({
        page: 1,
        limit: 50,
        status: 1,
      });
      setProducts(data.items ?? []);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i danh s�ch s?n ph?m ch? duy?t');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingProducts();
  }, [fetchPendingProducts]);

  const handleModeration = async (id: string, status: number) => {
    try {
      await productApi.updateProductStatus(id, status as any);
      message.success(status === 2 ? '�� duy?t s?n ph?m' : '�� t? ch?i s?n ph?m');
      await fetchPendingProducts();
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? c?p nh?t tr?ng th�i s?n ph?m');
    }
  };

  const rows = useMemo(
    () =>
      products.map((product) => ({
        ...product,
        displayImage:
          product.images?.find((image) => image.is_main)?.image_url ||
          product.images?.[0]?.image_url ||
          'https://placehold.co/120x120/png',
      })),
    [products],
  );

  const columns = [
    {
      title: 'S?n ph?m',
      key: 'product',
      width: 420,
      render: (_: unknown, record: any) => (
        <Space size="middle">
          <Image width={60} height={60} src={record.displayImage} className="rounded-lg border shadow-sm" />
          <div className="flex flex-col">
            <Text strong className="line-clamp-2">{record.name}</Text>
            <Text type="secondary" className="text-xs">ID: {record.id}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Gian h�ng',
      key: 'shop',
      render: (_: unknown, record: Product) => (
        <Tag color="blue">{record.shop?.name || '-'}</Tag>
      ),
    },
    {
      title: 'Gi� b�n',
      dataIndex: 'base_price',
      key: 'price',
      render: (value: number) => (
        <Text strong className="text-primary">
          {Number(value || 0).toLocaleString('vi-VN')} d
        </Text>
      ),
    },
    {
      title: 'Ng�y dang',
      key: 'created',
      render: (_: unknown, record: Product) => {
        const created = record.created_at || record.createdAt;
        return created ? new Date(created).toLocaleString('vi-VN') : '-';
      },
    },
    {
      title: 'Thao t�c',
      key: 'action',
      render: (_: unknown, record: Product) => (
        <Space>
          <Tooltip title="Xem chi ti?t">
            <Button icon={<EyeOutlined />} href={`/products/${record.id}`} />
          </Tooltip>
          <Button
            type="primary"
            size="small"
            className="bg-green-500 hover:bg-green-600 border-none"
            onClick={() => handleModeration(record.id, 2)}
          >
            Duy?t
          </Button>
          <Button danger size="small" onClick={() => handleModeration(record.id, 3)}>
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
          <Title level={2} className="!m-0 font-black">Ki?m duy?t s?n ph?m</Title>
          <Text type="secondary">X�c minh n?i dung s?n ph?m tr??c khi hi?n th? tr�n s�n</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchPendingProducts} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <Table
          columns={columns as any}
          dataSource={rows}
          rowKey="id"
          loading={isLoading}
          locale={{ emptyText: 'Kh�ng c� s?n ph?m ch? duy?t' }}
        />
      </Card>
    </div>
  );
};

export default ProductModerationPage;

