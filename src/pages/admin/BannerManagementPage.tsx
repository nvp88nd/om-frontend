import { Button, Card, Form, Image, Input, Modal, Popconfirm, Select, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { contentSystemApi } from '@/services';
import type { Banner } from '@/interfaces/content-system.interface';
import { getBannerDisplayLimit } from '@/utils/siteSettings';

const { Title, Text } = Typography;

const BannerManagementPage = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<number | undefined>(undefined);
  const [form] = Form.useForm();
  const bannerLimit = getBannerDisplayLimit();

  const fetchBanners = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await contentSystemApi.getBanners();
      setBanners(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách banner');
      setBanners([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBanners();
  }, [fetchBanners]);

  const openCreateModal = () => {
    setEditingBanner(null);
    form.setFieldsValue({ status: 1, position: 'HOME_TOP' });
    setIsModalOpen(true);
  };

  const openEditModal = (banner: Banner) => {
    setEditingBanner(banner);
    form.setFieldsValue({
      image_url: banner.image_url,
      link: banner.link,
      position: banner.position,
      status: Number(banner.status),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        image_url: values.image_url,
        link: values.link || undefined,
        position: values.position,
        status: Number(values.status),
      };

      setIsSubmitting(true);
      if (editingBanner) {
        await contentSystemApi.updateBanner(editingBanner.id, payload);
        message.success('Cập nhật banner thành công');
      } else {
        await contentSystemApi.createBanner(payload);
        message.success('Tạo banner thành công');
      }

      setIsModalOpen(false);
      form.resetFields();
      await fetchBanners();
    } catch (error: any) {
      if (error?.errorFields) {
        return;
      }
      message.error(error.message || 'Không thể lưu banner');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await contentSystemApi.deleteBanner(id);
      message.success('Đã xóa banner');
      await fetchBanners();
    } catch (error: any) {
      message.error(error.message || 'Không thể xóa banner');
    }
  };

  const rows = useMemo(
    () => {
      return banners
        .filter((banner) => {
          if (statusFilter === undefined) return true;
          return Number(banner.status) === Number(statusFilter);
        })
        .filter((banner) => {
          const q = search.trim().toLowerCase();
          if (!q) return true;
          const text = `${banner.position} ${banner.link || ''}`.toLowerCase();
          return text.includes(q);
        })
        .map((banner) => ({ ...banner, key: banner.id }));
    },
    [banners, statusFilter, search],
  );

  const activeBannerCount = useMemo(
    () => banners.filter((banner) => Number(banner.status) === 1).length,
    [banners],
  );

  const columns = [
    {
      title: 'Hình ảnh',
      dataIndex: 'image_url',
      key: 'image_url',
      render: (src: string) => <Image width={180} src={src} className="rounded-md" />,
    },
    {
      title: 'Liên kết',
      dataIndex: 'link',
      key: 'link',
      render: (value: string | undefined) => (
        value ? <Text className="text-xs" copyable>{value}</Text> : <Text type="secondary">-</Text>
      ),
    },
    {
      title: 'Vị trí',
      dataIndex: 'position',
      key: 'position',
      render: (position: string) => <Tag color="blue">{position}</Tag>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <Tag color={Number(status) === 1 ? 'green' : 'default'}>
          {Number(status) === 1 ? 'Đang hiển thị' : 'Đã tắt'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: unknown, record: Banner) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEditModal(record)} />
          <Popconfirm
            title="Xóa banner này?"
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-3">
        <div>
          <Title level={2} className="!m-0 font-black">Quản lý banner</Title>
          <Text type="secondary">Cấu hình các banner hiển thị trên website</Text>
          <div className="text-xs text-slate-500 mt-1">
            Banner đang bật: {activeBannerCount}/{bannerLimit}
          </div>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchBanners} className="rounded-xl" />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} disabled={activeBannerCount >= bannerLimit}>
            Thêm banner
          </Button>
        </Space>
      </div>

      {activeBannerCount >= bannerLimit && (
        <Card className="rounded-2xl border-none shadow-sm bg-amber-50 border border-amber-100">
          <Text className="text-amber-700">
            Đã chạm giới hạn banner đang bật theo cài đặt hệ thống. Hãy tắt bớt banner cũ hoặc tăng giới hạn trong trang cài đặt.
          </Text>
        </Card>
      )}

      <Card className="rounded-2xl border-none shadow-sm overflow-hidden">
        <div className="mb-4 flex flex-wrap gap-3">
          <Input.Search
            allowClear
            className="w-80"
            placeholder="Tìm theo vị trí hoặc link"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            allowClear
            placeholder="Lọc trạng thái"
            className="w-44"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            options={[
              { label: 'Đang hiển thị', value: 1 },
              { label: 'Đã tắt', value: 0 },
            ]}
          />
        </div>

        <Table
          dataSource={rows}
          columns={columns as any}
          rowKey="id"
          loading={isLoading}
          locale={{ emptyText: 'Chưa có banner nào' }}
        />
      </Card>

      <Modal
        title={editingBanner ? 'Cập nhật banner' : 'Thêm banner mới'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={isSubmitting}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            label="URL ảnh banner"
            name="image_url"
            rules={[{ required: true, message: 'Vui lòng nhập URL ảnh' }, { type: 'url', message: 'URL ảnh không hợp lệ' }]}
          >
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item label="Liên kết" name="link" rules={[{ type: 'url', message: 'URL liên kết không hợp lệ' }]}>
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item label="Vị trí hiển thị" name="position" rules={[{ required: true, message: 'Vui lòng chọn vị trí' }]}>
            <Select
              options={[
                { label: 'HOME_TOP', value: 'HOME_TOP' },
                { label: 'HOME_CENTER', value: 'HOME_CENTER' },
                { label: 'HOME_BOTTOM', value: 'HOME_BOTTOM' },
              ]}
            />
          </Form.Item>
          <Form.Item label="Trạng thái" name="status" rules={[{ required: true, message: 'Vui lòng chọn trạng thái' }]}>
            <Select
              options={[
                { label: 'Đang hiển thị', value: 1 },
                { label: 'Đã tắt', value: 0 },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BannerManagementPage;