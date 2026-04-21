import { Button, Card, Image, Input, Space, Table, Tabs, Tag, Tooltip, Typography, message } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { productApi } from '@/services';
import type { Product } from '@/interfaces/product.interface';

const { Title, Text } = Typography;

const ProductModerationPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [search, setSearch] = useState('');

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const status = activeTab === 'PENDING' ? 1 : activeTab === 'APPROVED' ? 2 : 3;
      const data = await productApi.getProducts({
        page: 1,
        limit: 100,
        status,
        search: search.trim() || undefined,
      });
      setProducts(data.items ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách sản phẩm kiểm duyệt');
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleModeration = async (id: string, status: number) => {
    try {
      await productApi.updateProductStatus(id, status as any);
      message.success(status === 2 ? 'Đã duyệt sản phẩm' : 'Đã từ chối sản phẩm');
      await fetchProducts();
    } catch (error: any) {
      message.error(error.message || 'Không thể cập nhật trạng thái sản phẩm');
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
      title: 'Sản phẩm',
      key: 'product',
      width: 420,
      render: (_: unknown, record: any) => (
        <Space size="middle">
          <Image width={60} height={60} src={record.displayImage} className="rounded-lg border shadow-sm" />
          <div className="flex flex-col">
            <Text strong className="line-clamp-2">{record.name}</Text>
            <Text type="secondary" className="text-xs">ID: {record.id}</Text>
            <Text type="secondary" className="text-xs">Danh mục: {record.category?.name || '-'}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Gian hàng',
      key: 'shop',
      render: (_: unknown, record: Product) => (
        <Tag color="blue">{record.shop?.name || '-'}</Tag>
      ),
    },
    {
      title: 'Giá bán',
      dataIndex: 'base_price',
      key: 'price',
      render: (value: number) => (
        <Text strong className="text-primary">
          {Number(value || 0).toLocaleString('vi-VN')} đ
        </Text>
      ),
    },
    {
      title: 'Ngày đăng',
      key: 'created',
      render: (_: unknown, record: Product) => {
        const created = record.created_at || record.createdAt;
        return created ? new Date(created).toLocaleString('vi-VN') : '-';
      },
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: Product) => (
        <Space>
          <Tooltip title="Xem chi tiết">
            <Button icon={<EyeOutlined />} href={`/products/${record.id}`} />
          </Tooltip>
          <Button
            type="primary"
            size="small"
            className="bg-green-500 hover:bg-green-600 border-none"
            disabled={Number(record.status) === 2}
            onClick={() => handleModeration(record.id, 2)}
          >
            Duyệt
          </Button>
          <Button danger size="small" disabled={Number(record.status) === 3} onClick={() => handleModeration(record.id, 3)}>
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
          <Title level={2} className="!m-0 font-black">Kiểm duyệt sản phẩm</Title>
          <Text type="secondary">Xác minh nội dung sản phẩm trước khi hiển thị trên sàn</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchProducts} className="rounded-xl" />
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key as any)}
            items={[
              { key: 'PENDING', label: 'Chờ duyệt' },
              { key: 'APPROVED', label: 'Đã duyệt' },
              { key: 'REJECTED', label: 'Từ chối' },
            ]}
          />
          <Input.Search
            className="w-full md:w-80"
            allowClear
            placeholder="Tìm theo tên sản phẩm, tên shop"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <Table
          columns={columns as any}
          dataSource={rows}
          rowKey="id"
          loading={isLoading}
          locale={{ emptyText: 'Không có sản phẩm phù hợp' }}
        />
      </Card>
    </div>
  );
};

export default ProductModerationPage;