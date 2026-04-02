import { Button, Card, Form, Image, Input, Modal, Popconfirm, Select, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { contentSystemApi } from '@/services';
import type { Banner } from '@/interfaces/content-system.interface';

const { Title, Text } = Typography;

const BannerManagementPage = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [form] = Form.useForm();

  const fetchBanners = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await contentSystemApi.getBanners();
      setBanners(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? t?i danh s�ch banner');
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
        message.success('C?p nh?t banner th�nh c�ng');
      } else {
        await contentSystemApi.createBanner(payload);
        message.success('T?o banner th�nh c�ng');
      }

      setIsModalOpen(false);
      form.resetFields();
      await fetchBanners();
    } catch (error: any) {
      if (error?.errorFields) {
        return;
      }
      message.error(error.message || 'Kh�ng th? luu banner');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await contentSystemApi.deleteBanner(id);
      message.success('�� x�a banner');
      await fetchBanners();
    } catch (error: any) {
      message.error(error.message || 'Kh�ng th? x�a banner');
    }
  };

  const rows = useMemo(
    () => banners.map((banner) => ({ ...banner, key: banner.id })),
    [banners],
  );

  const columns = [
    {
      title: 'H�nh ?nh',
      dataIndex: 'image_url',
      key: 'image_url',
      render: (src: string) => <Image width={180} src={src} className="rounded-md" />,
    },
    {
      title: 'Li�n k?t',
      dataIndex: 'link',
      key: 'link',
      render: (value: string | undefined) => (
        value ? <Text className="text-xs" copyable>{value}</Text> : <Text type="secondary">-</Text>
      ),
    },
    {
      title: 'V? tr�',
      dataIndex: 'position',
      key: 'position',
      render: (position: string) => <Tag color="blue">{position}</Tag>,
    },
    {
      title: 'Tr?ng th�i',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <Tag color={Number(status) === 1 ? 'green' : 'default'}>
          {Number(status) === 1 ? '�ang hi?n th?' : '�� t?t'}
        </Tag>
      ),
    },
    {
      title: 'Thao t�c',
      key: 'action',
      render: (_: unknown, record: Banner) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openEditModal(record)} />
          <Popconfirm
            title="X�a banner n�y?"
            okText="X�a"
            cancelText="H?y"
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
          <Title level={2} className="!m-0 font-black">Qu?n l� banner</Title>
          <Text type="secondary">C?u h�nh c�c banner hi?n th? tr�n website</Text>
        </div>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchBanners} className="rounded-xl" />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>Th�m banner</Button>
        </Space>
      </div>

      <Card className="rounded-2xl border-none shadow-sm overflow-hidden">
        <Table
          dataSource={rows}
          columns={columns as any}
          rowKey="id"
          loading={isLoading}
          locale={{ emptyText: 'Chua c� banner n�o' }}
        />
      </Card>

      <Modal
        title={editingBanner ? 'C?p nh?t banner' : 'Th�m banner m?i'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleSubmit}
        confirmLoading={isSubmitting}
        okText="Luu"
        cancelText="H?y"
      >
        <Form form={form} layout="vertical" className="mt-4">
          <Form.Item
            label="URL ?nh banner"
            name="image_url"
            rules={[{ required: true, message: 'Vui l�ng nh?p URL ?nh' }, { type: 'url', message: 'URL ?nh kh�ng h?p l?' }]}
          >
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item label="Li�n k?t" name="link" rules={[{ type: 'url', message: 'URL li�n k?t kh�ng h?p l?' }]}>
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item label="V? tr� hi?n th?" name="position" rules={[{ required: true, message: 'Vui l�ng ch?n v? tr�' }]}>
            <Select
              options={[
                { label: 'HOME_TOP', value: 'HOME_TOP' },
                { label: 'HOME_CENTER', value: 'HOME_CENTER' },
                { label: 'HOME_BOTTOM', value: 'HOME_BOTTOM' },
              ]}
            />
          </Form.Item>
          <Form.Item label="Tr?ng th�i" name="status" rules={[{ required: true, message: 'Vui l�ng ch?n tr?ng th�i' }]}>
            <Select
              options={[
                { label: '�ang hi?n th?', value: 1 },
                { label: '�� t?t', value: 0 },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BannerManagementPage;

