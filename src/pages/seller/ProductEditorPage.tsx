import { 
  Form, 
  Input, 
  InputNumber, 
  Select, 
  Upload, 
  Button, 
  Card, 
  Space, 
  Typography, 
  Row, 
  Col, 
  Divider, 
  message 
} from 'antd';
import { 
  PlusOutlined, 
  InboxOutlined, 
  ArrowLeftOutlined, 
  SaveOutlined 
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text } = Typography;
const { Dragger } = Upload;
const { TextArea } = Input;

const ProductEditorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const isEdit = !!id;

  const onFinish = (values: any) => {
    console.log('Success:', values);
    message.success(isEdit ? 'Cập nhật sản phẩm thành công!' : 'Đã thêm sản phẩm mới!');
    navigate('/seller-center/products');
  };

  return (
    <div className="max-w-[1000px] mx-auto pb-12">
      <div className="mb-6 flex items-center justify-between">
        <Space size="large">
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={() => navigate('/seller-center/products')}
            className="rounded-full flex items-center justify-center h-10 w-10 border-none shadow-sm"
          />
          <div>
            <Title level={2} className="!m-0 font-black">
              {isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
            </Title>
            <Text type="secondary">Cung cấp thông tin chi tiết để thu hút khách hàng</Text>
          </div>
        </Space>
        <Button 
          type="primary" 
          icon={<SaveOutlined />} 
          size="large"
          className="rounded-xl font-bold px-8 shadow-md"
          onClick={() => form.submit()}
        >
          {isEdit ? 'Lưu thay đổi' : 'Đăng sản phẩm'}
        </Button>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ status: 'ACTIVE' }}
        className="space-y-6"
      >
        {/* Hình ảnh sản phẩm */}
        <Card title={<span className="font-bold text-lg">Hình ảnh sản phẩm</span>} className="rounded-2xl border-none shadow-sm overflow-hidden">
          <Form.Item name="images" required rules={[{ required: true, message: 'Vui lòng tải lên ít nhất 1 hình ảnh' }]}>
            <Dragger
              multiple
              listType="picture-card"
              action="https://660d2bd96ddfa1c39c391552.mockapi.io/api/upload" // Mock API
              className="bg-slate-50 border-dashed rounded-2xl p-8"
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined className="text-primary" />
              </p>
              <p className="ant-upload-text font-bold">Kéo thả hoặc nhấp để tải ảnh</p>
              <p className="ant-upload-hint">Hỗ trợ .jpg, .png, .webp. Kích thước tối đa 5MB/ảnh.</p>
            </Dragger>
          </Form.Item>
        </Card>

        {/* Thông tin cơ bản */}
        <Card title={<span className="font-bold text-lg">Thông tin cơ bản</span>} className="rounded-2xl border-none shadow-sm">
          <Form.Item
            label="Tên sản phẩm"
            name="name"
            rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm' }]}
          >
            <Input placeholder="Ví dụ: iPhone 15 Pro Max 256GB" className="h-10 rounded-lg" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Danh mục"
                name="category"
                rules={[{ required: true, message: 'Vui lòng chọn danh mục' }]}
              >
                <Select placeholder="Chọn danh mục" className="h-10 rounded-lg">
                  <Select.Option value="electronics">Điện tử</Select.Option>
                  <Select.Option value="fashion">Thời trang</Select.Option>
                  <Select.Option value="home">Nhà cửa & Đời sống</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Thương hiệu"
                name="brand"
              >
                <Input placeholder="Ví dụ: Apple" className="h-10 rounded-lg" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Mô tả sản phẩm"
            name="description"
            rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}
          >
            <TextArea rows={6} placeholder="Mô tả chi tiết về sản phẩm..." className="rounded-lg" />
          </Form.Item>
        </Card>

        {/* Giá và Kho hàng */}
        <Card title={<span className="font-bold text-lg">Giá bán và Kho hàng</span>} className="rounded-2xl border-none shadow-sm">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="Giá bán (VND)"
                name="price"
                rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
              >
                <InputNumber
                  className="w-full h-10 rounded-lg flex items-center"
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => value!.replace(/\$\s?|(,*)/g, '')}
                  min={0}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Số lượng trong kho"
                name="stock"
                rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
              >
                <InputNumber className="w-full h-10 rounded-lg flex items-center" min={0} />
              </Form.Item>
            </Col>
          </Row>
          
          <Divider dashed />
          
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <Title level={5}>Phân loại sản phẩm (Biến thể)</Title>
            <Text type="secondary" className="block mb-4">Thêm các lựa chọn như màu sắc, kích thước để khách hàng dễ dàng chọn lựa.</Text>
            <Button type="dashed" icon={<PlusOutlined />} block className="h-12 rounded-xl border-2 font-bold">
              Thêm nhóm phân loại
            </Button>
          </div>
        </Card>

        <div className="flex justify-end gap-4 mt-8">
          <Button size="large" className="rounded-xl px-8" onClick={() => navigate('/seller-center/products')}>Hủy bỏ</Button>
          <Button type="primary" size="large" className="rounded-xl px-8 shadow-md" onClick={() => form.submit()}>
            {isEdit ? 'Lưu thay đổi' : 'Đăng sản phẩm'}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default ProductEditorPage;
