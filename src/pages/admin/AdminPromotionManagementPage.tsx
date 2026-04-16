import {
  DeleteOutlined,
  EditOutlined,
  GiftOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { Product } from '@/interfaces/product.interface';
import type { Shop } from '@/interfaces/shop.interface';
import type {
  CreatePromotionPayload,
  Promotion,
  PromotionTimeStatus,
} from '@/interfaces/promotion.interface';
import { PromotionDiscountType, PromotionType } from '@/interfaces/promotion.interface';
import { productApi, promotionApi, shopApi } from '@/services';
import {
  Badge,
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
type BadgeStatus = 'success' | 'processing' | 'default' | 'error' | 'warning';

const typeMeta: Record<number, { color: string; label: string }> = {
  [PromotionType.PRODUCT]: { color: 'purple', label: 'Sản phẩm' },
  [PromotionType.SHOP]: { color: 'blue', label: 'Cửa hàng' },
  [PromotionType.SYSTEM]: { color: 'gold', label: 'Toàn sàn' },
};

const toActiveFlag = (value: Promotion['is_active']) => value === 1 || value === true;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error && typeof error === 'object' && 'message' in error) {
    const messageValue = (error as { message?: unknown }).message;
    if (typeof messageValue === 'string') {
      return messageValue;
    }
  }
  return fallback;
};

const getTimeStatus = (promotion: Promotion) => {
  if (!toActiveFlag(promotion.is_active)) {
    return { color: 'default', label: 'Tạm tắt' };
  }

  const now = Date.now();
  const start = new Date(promotion.start_at).getTime();
  const end = new Date(promotion.end_at).getTime();

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { color: 'default', label: 'Không xác định' };
  }

  if (now < start) return { color: 'processing', label: 'Sắp diễn ra' };
  if (now > end) return { color: 'error', label: 'Đã kết thúc' };
  return { color: 'success', label: 'Đang chạy' };
};

const AdminPromotionManagementPage = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PromotionTimeStatus | undefined>(undefined);
  const [typeFilter, setTypeFilter] = useState<number | undefined>(undefined);
  const [form] = Form.useForm();

  const selectedType = Form.useWatch('type', form);
  const selectedShopId = Form.useWatch('shop_id', form);

  const fetchShops = useCallback(async () => {
    try {
      const response = await shopApi.getShops();
      setShops(response ?? []);
    } catch {
      setShops([]);
    }
  }, []);

  const fetchProductsByShop = useCallback(async (shopId?: string) => {
    if (!shopId) {
      setProducts([]);
      return;
    }

    try {
      const response = await productApi.getProducts({
        page: 1,
        limit: 100,
        shop_id: shopId,
      });

      setProducts(response.items ?? []);
    } catch {
      setProducts([]);
    }
  }, []);

  const fetchPromotions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await promotionApi.getAdminPromotions({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter,
        type: typeFilter,
      });

      setPromotions(response.items ?? []);
      setTotal(response.total ?? 0);
    } catch (error: unknown) {
      message.error(getErrorMessage(error, 'Không thể tải danh sách khuyến mãi toàn sàn'));
      setPromotions([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [page, search, statusFilter, typeFilter]);

  useEffect(() => {
    fetchShops();
  }, [fetchShops]);

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  useEffect(() => {
    void fetchProductsByShop(selectedShopId);
  }, [fetchProductsByShop, selectedShopId]);

  const shopMap = useMemo(() => {
    const map = new Map<string, Shop>();
    shops.forEach((shop) => map.set(shop.id, shop));
    return map;
  }, [shops]);

  const shopOptions = useMemo(
    () =>
      shops.map((shop) => ({
        label: shop.name,
        value: shop.id,
      })),
    [shops],
  );

  const productOptions = useMemo(
    () =>
      products.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [products],
  );

  const openCreateModal = () => {
    setEditingPromotion(null);
    form.resetFields();
    form.setFieldsValue({
      type: PromotionType.SYSTEM,
      discount_type: PromotionDiscountType.PERCENTAGE,
      is_active: true,
    });
    setProducts([]);
    setIsModalOpen(true);
  };

  const openEditModal = async (promotion: Promotion) => {
    setEditingPromotion(promotion);
    try {
      const detail = await promotionApi.getPromotionById(promotion.id);
      if (detail.shop_id) {
        await fetchProductsByShop(detail.shop_id);
      }

      form.setFieldsValue({
        name: detail.name,
        code: detail.code,
        type: Number(detail.type),
        discount_type: Number(detail.discount_type || PromotionDiscountType.PERCENTAGE),
        shop_id: detail.shop_id || undefined,
        discount_value: Number(detail.discount_value),
        min_order_value: detail.min_order_value ?? undefined,
        max_discount_value: detail.max_discount_value ?? undefined,
        usage_limit: detail.usage_limit ?? undefined,
        per_user_limit: detail.per_user_limit ?? undefined,
        is_active: toActiveFlag(detail.is_active),
        product_ids: detail.product_ids ?? [],
        active_range: [dayjs(detail.start_at), dayjs(detail.end_at)],
      });
      setIsModalOpen(true);
    } catch (error: unknown) {
      message.error(getErrorMessage(error, 'Không thể tải chi tiết khuyến mãi'));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await promotionApi.deletePromotion(id);
      message.success('Đã xóa khuyến mãi');
      await fetchPromotions();
    } catch (error: unknown) {
      message.error(getErrorMessage(error, 'Xóa khuyến mãi thất bại'));
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const payload: CreatePromotionPayload = {
        name: values.name,
        code: values.code?.trim() || undefined,
        type: Number(values.type),
        discount_type: Number(values.discount_type),
        shop_id: values.shop_id || undefined,
        discount_value: Number(values.discount_value),
        start_at: values.active_range[0].toISOString(),
        end_at: values.active_range[1].toISOString(),
        min_order_value: values.min_order_value ?? undefined,
        max_discount_value: values.max_discount_value ?? undefined,
        usage_limit: values.usage_limit ?? undefined,
        per_user_limit: values.per_user_limit ?? undefined,
        is_active: Boolean(values.is_active),
        product_ids: values.product_ids ?? [],
      };

      if (payload.type === PromotionType.SYSTEM) {
        payload.shop_id = undefined;
        payload.product_ids = [];
      }

      if (payload.type === PromotionType.SHOP) {
        payload.product_ids = [];
      }

      if ((payload.type === PromotionType.SHOP || payload.type === PromotionType.PRODUCT) && !payload.shop_id) {
        message.warning('Vui lòng chọn shop áp dụng');
        return;
      }

      if (payload.type === PromotionType.PRODUCT && (!payload.product_ids || payload.product_ids.length === 0)) {
        message.warning('Vui lòng chọn ít nhất 1 sản phẩm');
        return;
      }

      setIsSubmitting(true);
      if (editingPromotion) {
        await promotionApi.updatePromotion(editingPromotion.id, payload);
        message.success('Cập nhật khuyến mãi thành công');
      } else {
        await promotionApi.createPromotion(payload);
        message.success('Tạo khuyến mãi thành công');
      }

      setIsModalOpen(false);
      form.resetFields();
      await fetchPromotions();
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        'errorFields' in error &&
        Array.isArray((error as { errorFields?: unknown }).errorFields)
      ) {
        return;
      }
      message.error(getErrorMessage(error, 'Không thể lưu khuyến mãi'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý khuyến mãi toàn sàn</Title>
          <Text type="secondary">
            Quản lý voucher hệ thống và chiến dịch khuyến mãi theo từng shop/sản phẩm.
          </Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchPromotions} loading={isLoading}>
            Làm mới
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
            Tạo chiến dịch
          </Button>
        </Space>
      </div>

      <Card className="rounded-2xl border-none shadow-sm">
        <div className="flex flex-wrap gap-3 mb-4">
          <Input.Search
            placeholder="Tìm theo tên/mã voucher"
            allowClear
            className="w-72"
            onSearch={(value) => {
              setPage(1);
              setSearch(value.trim());
            }}
          />
          <Select
            allowClear
            placeholder="Loại khuyến mãi"
            className="w-44"
            value={typeFilter}
            onChange={(value) => {
              setPage(1);
              setTypeFilter(value);
            }}
            options={[
              { label: 'Toàn sàn', value: PromotionType.SYSTEM },
              { label: 'Cửa hàng', value: PromotionType.SHOP },
              { label: 'Sản phẩm', value: PromotionType.PRODUCT },
            ]}
          />
          <Select
            allowClear
            placeholder="Trạng thái"
            className="w-44"
            value={statusFilter}
            onChange={(value) => {
              setPage(1);
              setStatusFilter(value);
            }}
            options={[
              { label: 'Đang chạy', value: 'active' },
              { label: 'Sắp diễn ra', value: 'upcoming' },
              { label: 'Đã kết thúc', value: 'expired' },
              { label: 'Tạm tắt', value: 'inactive' },
            ]}
          />
        </div>

        <Table
          rowKey="id"
          loading={isLoading}
          dataSource={promotions}
          pagination={{
            current: page,
            total,
            pageSize: 10,
            onChange: (nextPage) => setPage(nextPage),
          }}
          columns={[
            {
              title: 'Mã voucher',
              dataIndex: 'code',
              key: 'code',
              render: (value: string | null | undefined) => value || '-',
            },
            {
              title: 'Chương trình',
              key: 'name',
              render: (_: unknown, record: Promotion) => (
                <div className="flex flex-col">
                  <Text strong>{record.name}</Text>
                  <Text type="secondary" className="text-xs">
                    ID: {record.id}
                  </Text>
                </div>
              ),
            },
            {
              title: 'Loại',
              dataIndex: 'type',
              key: 'type',
              render: (value: number) => {
                const meta = typeMeta[Number(value)] || { color: 'default', label: 'Khác' };
                return <Tag color={meta.color}>{meta.label}</Tag>;
              },
            },
            {
              title: 'Shop áp dụng',
              key: 'shop',
              render: (_: unknown, record: Promotion) => {
                if (!record.shop_id) return <Text type="secondary">Toàn hệ thống</Text>;
                const shop = shopMap.get(record.shop_id);
                return <Text>{shop?.name || record.shop_id}</Text>;
              },
            },
            {
              title: 'Mức giảm',
              key: 'discount',
              render: (_: unknown, record: Promotion) => {
                const isFixed = Number(record.discount_type) === PromotionDiscountType.FIXED_AMOUNT;
                return (
                  <Text strong>
                    {isFixed
                      ? `${Number(record.discount_value).toLocaleString('vi-VN')}đ`
                      : `${Number(record.discount_value)}%`}
                  </Text>
                );
              },
            },
            {
              title: 'Hiệu lực',
              key: 'duration',
              render: (_: unknown, record: Promotion) => (
                <div className="flex flex-col text-xs">
                  <span>Từ: {dayjs(record.start_at).format('DD/MM/YYYY HH:mm')}</span>
                  <span>Đến: {dayjs(record.end_at).format('DD/MM/YYYY HH:mm')}</span>
                </div>
              ),
            },
            {
              title: 'Trạng thái',
              key: 'status',
              render: (_: unknown, record: Promotion) => {
                const status = getTimeStatus(record);
                return <Badge status={status.color as BadgeStatus} text={status.label} />;
              },
            },
            {
              title: 'Sử dụng',
              key: 'usage',
              render: (_: unknown, record: Promotion) => {
                const used = Number(record.used_count || 0);
                const limit = record.usage_limit ?? null;
                return <span>{limit ? `${used}/${limit}` : `${used}/∞`}</span>;
              },
            },
            {
              title: 'Thao tác',
              key: 'actions',
              render: (_: unknown, record: Promotion) => (
                <Space>
                  <Button icon={<EditOutlined />} size="small" onClick={() => void openEditModal(record)} />
                  <Popconfirm
                    title="Xóa khuyến mãi này?"
                    okText="Xóa"
                    cancelText="Hủy"
                    onConfirm={() => void handleDelete(record.id)}
                  >
                    <Button icon={<DeleteOutlined />} danger size="small" />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => void handleSubmit()}
        confirmLoading={isSubmitting}
        width={760}
        title={
          <Space>
            <GiftOutlined />
            {editingPromotion ? 'Cập nhật chiến dịch' : 'Tạo chiến dịch mới'}
          </Space>
        }
        okText={editingPromotion ? 'Cập nhật' : 'Tạo mới'}
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" className="pt-3">
          <Form.Item name="name" label="Tên chương trình" rules={[{ required: true, message: 'Nhập tên chương trình' }]}>
            <Input placeholder="Ví dụ: Mega Sale tháng 4" maxLength={255} />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Form.Item name="code" label="Mã voucher (không bắt buộc)">
              <Input placeholder="Ví dụ: MEGA10" maxLength={60} />
            </Form.Item>
            <Form.Item name="type" label="Loại khuyến mãi" rules={[{ required: true, message: 'Chọn loại khuyến mãi' }]}>
              <Select
                options={[
                  { label: 'Khuyến mãi toàn sàn', value: PromotionType.SYSTEM },
                  { label: 'Khuyến mãi cửa hàng', value: PromotionType.SHOP },
                  { label: 'Khuyến mãi sản phẩm', value: PromotionType.PRODUCT },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item
            name="discount_type"
            label="Hình thức giảm"
            rules={[{ required: true, message: 'Chọn hình thức giảm' }]}
          >
            <Select
              options={[
                { label: 'Theo phần trăm (%)', value: PromotionDiscountType.PERCENTAGE },
                { label: 'Số tiền cố định (đ)', value: PromotionDiscountType.FIXED_AMOUNT },
              ]}
            />
          </Form.Item>

          {(Number(selectedType) === PromotionType.SHOP || Number(selectedType) === PromotionType.PRODUCT) && (
            <Form.Item
              name="shop_id"
              label="Shop áp dụng"
              rules={[{ required: true, message: 'Chọn shop áp dụng' }]}
            >
              <Select showSearch optionFilterProp="label" options={shopOptions} placeholder="Chọn shop" />
            </Form.Item>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) => prevValues.discount_type !== currentValues.discount_type}
            >
              {({ getFieldValue }) => {
                const isPercentage = Number(getFieldValue('discount_type')) === PromotionDiscountType.PERCENTAGE;
                return (
                  <Form.Item
                    name="discount_value"
                    label={isPercentage ? 'Giảm giá (%)' : 'Số tiền giảm (đ)'}
                    rules={[{ required: true, message: 'Nhập mức giảm' }]}
                  >
                    <InputNumber
                      min={0}
                      max={isPercentage ? 100 : undefined}
                      className="w-full"
                      placeholder={isPercentage ? '0 - 100' : 'Nhập số tiền'}
                    />
                  </Form.Item>
                );
              }}
            </Form.Item>
            <Form.Item name="min_order_value" label="Giá trị đơn tối thiểu">
              <InputNumber min={0} className="w-full" placeholder="Không bắt buộc" />
            </Form.Item>
            <Form.Item
              noStyle
              shouldUpdate={(prevValues, currentValues) => prevValues.discount_type !== currentValues.discount_type}
            >
              {({ getFieldValue }) => {
                const isPercentage = Number(getFieldValue('discount_type')) === PromotionDiscountType.PERCENTAGE;
                if (!isPercentage) return null;
                return (
                  <Form.Item name="max_discount_value" label="Giảm tối đa">
                    <InputNumber min={0} className="w-full" placeholder="Không bắt buộc" />
                  </Form.Item>
                );
              }}
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Form.Item name="usage_limit" label="Giới hạn lượt dùng toàn chương trình">
              <InputNumber min={1} className="w-full" placeholder="Không giới hạn" />
            </Form.Item>
            <Form.Item name="per_user_limit" label="Giới hạn lượt dùng / người dùng">
              <InputNumber min={1} className="w-full" placeholder="Không giới hạn" />
            </Form.Item>
          </div>

          <Form.Item
            name="active_range"
            label="Thời gian áp dụng"
            rules={[{ required: true, message: 'Chọn thời gian áp dụng' }]}
          >
            <RangePicker showTime className="w-full" />
          </Form.Item>

          {Number(selectedType) === PromotionType.PRODUCT && (
            <Form.Item
              name="product_ids"
              label="Sản phẩm áp dụng"
              rules={[{ required: true, message: 'Chọn tối thiểu 1 sản phẩm' }]}
            >
              <Select
                mode="multiple"
                showSearch
                options={productOptions}
                placeholder="Chọn sản phẩm theo shop đã chọn"
                optionFilterProp="label"
              />
            </Form.Item>
          )}

          <Form.Item name="is_active" label="Trạng thái" initialValue={true}>
            <Select
              options={[
                { label: 'Bật chương trình', value: true },
                { label: 'Tạm tắt', value: false },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminPromotionManagementPage;
