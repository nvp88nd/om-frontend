import { Table, Button, Space, Input, Select, Tag, Card, Typography, Image, Badge, Tooltip, Popconfirm, message } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi, productApi } from '@/services';
import { formatCurrencyVND, normalizeShopOrderStatus } from '@/utils/seller';

const { Title, Text } = Typography;

const ProductManagementPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [soldByProduct, setSoldByProduct] = useState<Record<string, number>>({});

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const resp = await productApi.getMyShopProducts({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter ? Number(statusFilter) : undefined,
      } as any);
      setProducts(resp.items ?? []);
      setTotal(resp.total ?? 0);
      const items = resp.items ?? [];

      // If backend already returns sold_count for all products, prefer that and skip expensive orders fetch
      const hasSoldCountForAll = items.length > 0 && items.every((p: any) => p.sold_count !== undefined);
      if (hasSoldCountForAll) {
        const soldMap: Record<string, number> = {};
        for (const p of items) {
          soldMap[p.id] = Number(p.sold_count || 0);
        }
        setSoldByProduct(soldMap);
      } else {
        const orders = await orderApi.getShopOrders();
        const soldMap: Record<string, number> = {};
        for (const order of orders ?? []) {
          if (normalizeShopOrderStatus(order.status) !== 'DELIVERED') continue;

          for (const item of order.items || []) {
            const productId = item.variant?.product?.id;
            if (!productId) continue;
            soldMap[productId] = (soldMap[productId] || 0) + Number(item.quantity || 0);
          }
        }
        setSoldByProduct(soldMap);
      }
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách sản phẩm');
      setProducts([]);
      setTotal(0);
      setSoldByProduct({});
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);
  const handleDelete = async (id: string) => {
    try {
      await productApi.deleteProduct(id);
      message.success('Đã xóa sản phẩm');
      await fetchProducts();
    } catch (error: any) {
      message.error(error.message || 'Xóa sản phẩm thất bại');
    }
  };

  const statusTag = (status: number) => {
    if (status === 2) return <Tag color="green" className="rounded-full px-3">Đang bán</Tag>;
    if (status === 1) return <Tag color="orange" className="rounded-full px-3">Chờ duyệt</Tag>;
    if (status === 3) return <Tag color="red" className="rounded-full px-3">Từ chối</Tag>;
    return <Tag color="default" className="rounded-full px-3">Nháp</Tag>;
  };

  const columns = useMemo(
    () => [
      {
        title: 'Sản phẩm',
        key: 'product',
        width: 420,
        render: (_: any, record: any) => {
          const image =
            record.images?.find((img: any) => img.is_main)?.image_url ||
            record.images?.[0]?.image_url ||
            'https://placehold.co/120x120/png';

          return (
            <Space size="middle">
              <Image
                width={60}
                height={60}
                src={image}
                fallback="https://placehold.co/60x60/png"
                className="rounded-lg object-cover border border-slate-100"
              />
              <div className="flex flex-col">
                <Text strong className="text-slate-800 hover:text-primary cursor-pointer transition-colors line-clamp-2 max-w-[300px]">
                  {record.name}
                </Text>
                <Text type="secondary" className="text-xs">ID: {record.id}</Text>
              </div>
            </Space>
          );
        },
      },
      {
        title: 'Phân loại',
        key: 'category',
        render: (_: any, record: any) => record.category?.name || '-',
      },
      {
        title: 'Giá bán',
        dataIndex: 'base_price',
        key: 'price',
        render: (price: number) => (
          <Text strong className="text-primary">
            {formatCurrencyVND(Number(price || 0))}
          </Text>
        ),
      },
      {
        title: 'Kho hàng',
        key: 'stock',
        render: (_: any, record: any) => {
          const stock = (record.variants ?? []).reduce(
            (sum: number, variant: any) => sum + Number(variant.stock || 0),
            0,
          );
          return <Badge count={stock} overflowCount={999} color={stock < 10 ? 'red' : 'green'} />;
        },
      },
      {
        title: 'Đã bán',
        key: 'sold',
        render: (_: unknown, record: any) => {
          const fromProduct = Number(record.sold_count ?? record.soldCount ?? NaN);
          if (Number.isFinite(fromProduct) && !Number.isNaN(fromProduct)) return fromProduct;
          return soldByProduct[record.id] || 0;
        },
      },
      {
        title: 'Trạng thái',
        dataIndex: 'status',
        key: 'status',
        render: (status: number) => statusTag(Number(status)),
      },
      {
        title: 'Thao tác',
        key: 'action',
        align: 'center' as const,
        render: (_: any, record: any) => (
          <Space size="small">
            <Tooltip title="Xem chi tiết">
              <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/products/${record.id}`)} size="small" />
            </Tooltip>
            <Tooltip title="Chỉnh sửa">
              <Button
                type="text"
                icon={<EditOutlined className="text-blue-500" />}
                size="small"
                onClick={() => navigate(`/seller-center/products/edit/${record.id}`)}
              />
            </Tooltip>
            <Tooltip title="Xóa">
              <Popconfirm
                title="Xóa sản phẩm này?"
                okText="Xóa"
                cancelText="Hủy"
                onConfirm={() => handleDelete(record.id)}
              >
                <Button type="text" icon={<DeleteOutlined className="text-red-500" />} size="small" />
              </Popconfirm>
            </Tooltip>
          </Space>
        ),
      },
    ],
    [navigate, soldByProduct],
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý sản phẩm</Title>
          <Text type="secondary">Quản lý kho hàng và thông tin sản phẩm của bạn</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchProducts} className="rounded-xl" />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            className="rounded-xl font-bold shadow-md shadow-primary/20"
            onClick={() => navigate('/seller-center/products/create')}
          >
            Thêm sản phẩm mới
          </Button>
        </Space>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="Tìm kiếm theo tên sản phẩm..."
            prefix={<SearchOutlined className="text-slate-400" />}
            className="max-w-md h-10 rounded-xl"
            allowClear
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <Select
            allowClear
            placeholder="Lọc theo trạng thái"
            className="min-w-56"
            value={statusFilter}
            options={[
              { value: '0', label: 'Nháp' },
              { value: '1', label: 'Chờ duyệt' },
              { value: '2', label: 'Đang bán' },
              { value: '3', label: 'Từ chối' },
            ]}
            onChange={(value) => {
              setPage(1);
              setStatusFilter(value);
            }}
          />
        </div>

        <Table
          columns={columns as any}
          dataSource={products}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            total,
            pageSize: 10,
            onChange: (nextPage) => setPage(nextPage),
            showTotal: (value) => `Tổng cộng ${value} sản phẩm`,
          }}
        />
      </Card>
    </div>
  );
};

export default ProductManagementPage;