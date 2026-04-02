import { Table, Button, Space, Input, Tag, Card, Typography, Image, Badge, Tooltip, Popconfirm, message } from 'antd';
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
import { productApi } from '@/services';

const { Title, Text } = Typography;

const ProductManagementPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const resp = await productApi.getMyShopProducts({
        page,
        limit: 10,
        search: search || undefined,
      } as any);
      setProducts(resp.items ?? []);
      setTotal(resp.total ?? 0);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i danh s�ch s?n ph?m');
      setProducts([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (id: string) => {
    try {
      await productApi.deleteProduct(id);
      message.success('�� x�a s?n ph?m');
      await fetchProducts();
    } catch (error: any) {
      message.error(error.message || 'X�a s?n ph?m th?t b?i');
    }
  };

  const statusTag = (status: number) => {
    if (status === 2) return <Tag color="green" className="rounded-full px-3">�ang b�n</Tag>;
    if (status === 1) return <Tag color="orange" className="rounded-full px-3">Ch? duy?t</Tag>;
    if (status === 3) return <Tag color="red" className="rounded-full px-3">T? ch?i</Tag>;
    return <Tag color="default" className="rounded-full px-3">Nh�p</Tag>;
  };

  const columns = useMemo(
    () => [
      {
        title: 'S?n ph?m',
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
        title: 'Ph�n lo?i',
        key: 'category',
        render: (_: any, record: any) => record.category?.name || '-',
      },
      {
        title: 'Gi� b�n',
        dataIndex: 'base_price',
        key: 'price',
        render: (price: number) => (
          <Text strong className="text-primary">
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(price || 0))}
          </Text>
        ),
      },
      {
        title: 'Kho h�ng',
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
        title: '�� b�n',
        key: 'sold',
        render: () => 0,
      },
      {
        title: 'Tr?ng th�i',
        dataIndex: 'status',
        key: 'status',
        render: (status: number) => statusTag(Number(status)),
      },
      {
        title: 'Thao t�c',
        key: 'action',
        align: 'center' as const,
        render: (_: any, record: any) => (
          <Space size="small">
            <Tooltip title="Xem chi ti?t">
              <Button type="text" icon={<EyeOutlined />} onClick={() => navigate(`/products/${record.id}`)} size="small" />
            </Tooltip>
            <Tooltip title="Ch?nh s?a">
              <Button
                type="text"
                icon={<EditOutlined className="text-blue-500" />}
                size="small"
                onClick={() => navigate(`/seller-center/products/edit/${record.id}`)}
              />
            </Tooltip>
            <Tooltip title="X�a">
              <Popconfirm
                title="X�a s?n ph?m n�y?"
                okText="X�a"
                cancelText="H?y"
                onConfirm={() => handleDelete(record.id)}
              >
                <Button type="text" icon={<DeleteOutlined className="text-red-500" />} size="small" />
              </Popconfirm>
            </Tooltip>
          </Space>
        ),
      },
    ],
    [navigate],
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <Title level={2} className="!m-0 font-black">Qu?n l� s?n ph?m</Title>
          <Text type="secondary">Qu?n l� kho h�ng v� th�ng tin s?n ph?m c?a b?n</Text>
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
            Th�m s?n ph?m m?i
          </Button>
        </Space>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <Input
            placeholder="T�m ki?m theo t�n s?n ph?m..."
            prefix={<SearchOutlined className="text-slate-400" />}
            className="max-w-md h-10 rounded-xl"
            allowClear
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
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
            showTotal: (value) => `T?ng c?ng ${value} s?n ph?m`,
          }}
        />
      </Card>
    </div>
  );
};

export default ProductManagementPage;
