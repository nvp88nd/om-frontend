import type { CreateAddressPayload, UserAddress } from '@/interfaces';
import { userApi } from '@/services';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, Col, Divider, Empty, Form, Input, Modal, Popconfirm, Row, Tag, Typography, message } from 'antd';
import { useEffect, useState } from 'react';

const { Title, Text, Paragraph } = Typography;

const AddressPage = () => {
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<UserAddress | null>(null);
  const [form] = Form.useForm();

  const fetchAddresses = async () => {
    setIsLoading(true);
    try {
      const data = await userApi.getAddresses();
      setAddresses(data);
    } catch (error: any) {
      message.error('Không thể tải danh sách địa chỉ');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleOpenModal = (address?: UserAddress) => {
    if (address) {
      setEditingAddress(address);
      form.setFieldsValue({
        ...address,
        is_default: address.is_default === 1
      });
    } else {
      setEditingAddress(null);
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const onFinish = async (values: any) => {
    setIsLoading(true);
    try {
      const payload: CreateAddressPayload = {
        ...values,
        is_default: values.is_default ? 1 : 0
      };

      if (editingAddress) {
        await userApi.updateAddress(editingAddress.id, payload);
        message.success('Cập nhật địa chỉ thành công!');
      } else {
        await userApi.createAddress(payload);
        message.success('Thêm địa chỉ mới thành công!');
      }
      setIsModalOpen(false);
      fetchAddresses();
    } catch (error: any) {
      message.error(error.message || 'Thao tác thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await userApi.deleteAddress(id);
      message.success('Đã xóa địa chỉ');
      fetchAddresses();
    } catch (error: any) {
      message.error('Xóa địa chỉ thất bại');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await userApi.setAddressDefault(id);
      message.success('Đã thiết lập địa chỉ mặc định');
      fetchAddresses();
    } catch (error: any) {
      message.error('Thiết lập thất bại');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <Title level={4} className="!mb-1">Địa chỉ của tôi</Title>
          <Text type="secondary">Quản lý địa chỉ nhận hàng của bạn</Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={() => handleOpenModal()}
          className="rounded-lg h-12 font-bold px-6"
        >
          Thêm địa chỉ mới
        </Button>
      </div>

      {isLoading && addresses.length === 0 ? (
        <div className="py-20 text-center">Đang tải...</div>
      ) : addresses.length > 0 ? (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <Card key={addr.id} className="rounded-xl border-slate-100 hover:border-orange-200 transition-colors shadow-sm bg-white">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-bold text-lg">{addr.receiver_name}</span>
                    <Divider type="vertical" />
                    <span className="text-slate-500">{addr.phone_number}</span>
                    {addr.is_default === 1 && <Tag color="orange" className="ml-2 rounded-full px-3">Mặc định</Tag>}
                  </div>
                  <Paragraph className="text-slate-600 mb-1">
                    {addr.detail_address}
                  </Paragraph>
                  <Paragraph className="text-slate-600 mb-0">
                    {addr.ward}, {addr.district}, {addr.province}
                  </Paragraph>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-4">
                    <Button
                      type="link"
                      className="p-0 text-blue-500 font-medium"
                      onClick={() => handleOpenModal(addr)}
                    >
                      Cập nhật
                    </Button>
                    {addr.is_default !== 1 && (
                      <Popconfirm title="Xóa địa chỉ này?" onConfirm={() => handleDelete(addr.id)}>
                        <Button type="link" danger className="p-0 font-medium">Xóa</Button>
                      </Popconfirm>
                    )}
                  </div>
                  {addr.is_default !== 1 && (
                    <Button size="small" className="rounded-md" onClick={() => handleSetDefault(addr.id)}>
                      Thiết lập mặc định
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="py-20 bg-slate-50 rounded-2xl">
          <Empty description="Bạn chưa có địa chỉ nào" />
        </div>
      )}

      {/* Address Modal */}
      <Modal
        title={<Title level={4} className="!m-0">{editingAddress ? 'Cập nhật địa chỉ' : 'Địa chỉ mới'}</Title>}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={600}
        centered
        className="rounded-2xl overflow-hidden"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
          size="large"
          className="mt-6"
        >
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label={<span className="font-medium">Họ và tên</span>}
                name="receiver_name"
                rules={[{ required: true, message: 'Nhập họ tên người nhận!' }]}
              >
                <Input placeholder="Tên người nhận" className="rounded-lg" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label={<span className="font-medium">Số điện thoại</span>}
                name="phone_number"
                rules={[{ required: true, message: 'Nhập số điện thoại!' }]}
              >
                <Input placeholder="Số điện thoại" className="rounded-lg" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                label={<span className="font-medium">Tỉnh/Thành phố</span>}
                name="province"
                rules={[{ required: true, message: 'Chọn tỉnh!' }]}
              >
                <Input placeholder="Tỉnh/Thành phố" className="rounded-lg" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label={<span className="font-medium">Quận/Huyện</span>}
                name="district"
                rules={[{ required: true, message: 'Chọn huyện!' }]}
              >
                <Input placeholder="Quận/Huyện" className="rounded-lg" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                label={<span className="font-medium">Phường/Xã</span>}
                name="ward"
                rules={[{ required: true, message: 'Chọn xã!' }]}
              >
                <Input placeholder="Phường/Xã" className="rounded-lg" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label={<span className="font-medium">Địa chỉ cụ thể</span>}
            name="detail_address"
            rules={[{ required: true, message: 'Nhập địa chỉ cụ thể!' }]}
          >
            <Input.TextArea placeholder="Số nhà, tên đường..." className="rounded-lg" rows={3} />
          </Form.Item>

          <Form.Item name="is_default" valuePropName="checked">
            <Checkbox>Đặt làm địa chỉ mặc định</Checkbox>
          </Form.Item>

          <div className="flex justify-end gap-3 mt-8">
            <Button className="h-12 px-8 rounded-lg" onClick={() => setIsModalOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              className="h-12 px-12 font-bold rounded-lg"
            >
              Hoàn thành
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AddressPage;
