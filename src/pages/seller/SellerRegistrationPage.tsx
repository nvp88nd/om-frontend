import { Steps, Form, Input, Button, Card, Typography, Space, Upload, message, Divider } from 'antd';
import { ShopOutlined, UserOutlined, FileTextOutlined, CheckCircleOutlined, InboxOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Dragger } = Upload;

const SellerRegistrationPage = () => {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const steps = [
    { title: 'Thông tin Shop', icon: <ShopOutlined /> },
    { title: 'Định danh', icon: <UserOutlined /> },
    { title: 'Điều khoản', icon: <FileTextOutlined /> },
    { title: 'Hoàn tất', icon: <CheckCircleOutlined /> },
  ];

  const next = () => setCurrent(current + 1);
  const prev = () => setCurrent(current - 1);

  const renderContent = () => {
    switch (current) {
      case 0:
        return (
          <div className="space-y-4 animate-in fade-in duration-500">
            <Form.Item label="Tên gian hàng" name="shopName" rules={[{ required: true }]}><Input placeholder="Ví dụ: Tech World Official" className="h-11 rounded-lg" /></Form.Item>
            <Form.Item label="Số điện thoại liên hệ" name="phone" rules={[{ required: true }]}><Input placeholder="090xxxxxxx" className="h-11 rounded-lg" /></Form.Item>
            <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email' }]}><Input placeholder="shop@example.com" className="h-11 rounded-lg" /></Form.Item>
            <Form.Item label="Địa chỉ lấy hàng" name="address" rules={[{ required: true }]}><Input.TextArea rows={3} placeholder="Số nhà, Tên đường, Phường/Xã..." className="rounded-lg" /></Form.Item>
          </div>
        );
      case 1:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div>
              <Text strong>Hình ảnh CCCD / Hộ chiếu (Mặt trước & Mặt sau)</Text>
              <Dragger className="mt-2 bg-slate-50 border-dashed rounded-xl p-8" multiple>
                <p className="ant-upload-drag-icon"><InboxOutlined className="text-primary" /></p>
                <p className="ant-upload-text font-bold">Tải lên ảnh định danh</p>
                <p className="ant-upload-hint">Ảnh rõ nét, không bị lóa hoặc mất góc.</p>
              </Dragger>
            </div>
            <Form.Item label="Mã số thuế (nếu có)" name="taxCode"><Input placeholder="Nhập MST doanh nghiệp hoặc cá nhân" className="h-11 rounded-lg" /></Form.Item>
          </div>
        );
      case 2:
        return (
          <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 h-64 overflow-y-auto text-sm text-slate-600 animate-in fade-in duration-500">
            <Title level={5}>Điều khoản sử dụng cho Người bán</Title>
            <p>1. Người bán cam kết cung cấp hàng hóa chính hãng, đúng mô tả...</p>
            <p>2. Phí sàn (Commission Fee) được tính dựa trên ngành hàng...</p>
            <p>3. Thời gian đối soát và chuyển tiền là T+3...</p>
            <p>4. Các hành vi gian lận sẽ bị khóa tài khoản vĩnh viễn...</p>
          </div>
        );
      case 3:
        return (
          <div className="text-center py-10 animate-in zoom-in duration-500">
            <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircleOutlined className="text-4xl" /></div>
            <Title level={3}>Đăng ký thành công!</Title>
            <Text type="secondary" className="block mb-8">Hồ sơ của bạn đã được gửi tới Ban quản trị. Chúng tôi sẽ phê duyệt trong vòng 24-48h làm việc.</Text>
            <Button type="primary" size="large" className="rounded-xl px-10 shadow-md" onClick={() => navigate('/seller-center/dashboard')}>Vào Kênh người bán</Button>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="max-w-[800px] mx-auto py-10">
      <div className="mb-8 flex items-center gap-4">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} className="rounded-full border-none shadow-sm" />
        <Title level={2} className="!m-0 font-black">Trở thành Người bán tại OpenMarket</Title>
      </div>

      <Card className="rounded-3xl border-none shadow-xl overflow-hidden p-0">
        <div className="bg-primary/5 p-8 border-b border-primary/10">
          <Steps current={current} items={steps} responsive={false} />
        </div>
        
        <div className="p-8 sm:p-12">
          <Form form={form} layout="vertical">
            {renderContent()}
            
            {current < 3 && (
              <div className="mt-12 flex justify-between items-center pt-8 border-t border-slate-100">
                <Button disabled={current === 0} onClick={prev} size="large" className="rounded-xl px-8 border-slate-200">Quay lại</Button>
                <Button type="primary" onClick={next} size="large" className="rounded-xl px-10 shadow-md">
                  {current === 2 ? 'Đồng ý & Đăng ký' : 'Tiếp tục'}
                </Button>
              </div>
            )}
          </Form>
        </div>
      </Card>
      
      <div className="mt-10 text-center">
        <Text type="secondary">Bạn cần hỗ trợ? <Button type="link" className="p-0">Liên hệ trung tâm trợ giúp</Button></Text>
      </div>
    </div>
  );
};

export default SellerRegistrationPage;
