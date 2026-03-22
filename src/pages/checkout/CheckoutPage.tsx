import { Button, Typography, Row, Col, Divider, Card, Radio, Space, message, Tag, Breadcrumb } from 'antd';
import { EnvironmentOutlined, CreditCardOutlined, SafetyCertificateOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useState, useEffect } from 'react';
import { userApi, orderApi } from '@/services';
import type { UserAddress, CreateOrderPayload } from '@/interfaces';
import { PaymentMethod } from '@/interfaces/order.interface';

const { Title, Text, Paragraph } = Typography;

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, refreshCart } = useCart();
  const selectedVariantIds = location.state?.selectedVariantIds as string[] || [];

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.COD);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedVariantIds.length === 0) {
      navigate('/cart');
      return;
    }

    const fetchAddresses = async () => {
      try {
        const data = await userApi.getAddresses();
        setAddresses(data);
        const defaultAddr = data.find(a => a.is_default === 1);
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
        else if (data.length > 0) setSelectedAddressId(data[0].id);
      } catch (error) {
        message.error('Không thể tải địa chỉ giao hàng');
      }
    };

    fetchAddresses();
  }, [selectedVariantIds, navigate]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const selectedProducts = cart?.items.filter(item => selectedVariantIds.includes(item.variant_id)) || [];
  const totalProductAmount = selectedProducts.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = 0; // Giả sử freeship
  const totalAmount = totalProductAmount + shippingFee;

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      message.warning('Vui lòng chọn địa chỉ giao hàng');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateOrderPayload = {
        items: selectedProducts.map(p => ({
          variant_id: p.variant_id,
          quantity: p.quantity
        })),
        payment_method: paymentMethod,
        shipping_address_id: selectedAddressId
      };

      await orderApi.createOrder(payload);
      message.success('Đặt hàng thành công!');
      await refreshCart();
      navigate('/user/orders');
    } catch (error: any) {
      message.error(error.message || 'Đặt hàng thất bại. Vui lòng thử lại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <Breadcrumb items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: <Link to="/cart">Giỏ hàng</Link> },
          { title: 'Thanh toán' },
        ]} />
        <div className="flex items-center gap-4 mt-4">
          <Link to="/cart" className="text-slate-400 hover:text-primary transition-colors">
            <ArrowLeftOutlined className="text-xl" />
          </Link>
          <Title level={2} className="!m-0 font-black tracking-tight text-slate-900">Thanh toán đơn hàng</Title>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* Left: Info */}
        <Col xs={24} lg={16}>
          <div className="space-y-6">
            {/* Address Section */}
            <Card className="rounded-2xl shadow-sm border-slate-100 overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <EnvironmentOutlined className="text-xl text-primary" />
                  <Title level={4} className="!m-0 font-bold">Địa chỉ giao hàng</Title>
                </div>
                <Link to="/user/address" className="text-primary font-medium hover:underline">Quản lý địa chỉ</Link>
              </div>

              {addresses.length > 0 ? (
                <Radio.Group 
                  className="w-full space-y-4" 
                  value={selectedAddressId} 
                  onChange={(e) => setSelectedAddressId(e.target.value)}
                >
                  {addresses.map(addr => (
                    <Radio 
                      key={addr.id} 
                      value={addr.id} 
                      className={`w-full p-4 rounded-xl border transition-all m-0 ${selectedAddressId === addr.id ? 'border-primary bg-orange-50/30' : 'border-slate-100'}`}
                    >
                      <div className="inline-flex flex-col ml-2 align-top">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-bold text-slate-800">{addr.receiver_name}</span>
                          <span className="text-slate-400 font-normal">|</span>
                          <span className="text-slate-600">{addr.phone_number}</span>
                          {addr.is_default === 1 && <Tag color="orange" className="rounded-full px-2 border-none text-[10px]">Mặc định</Tag>}
                        </div>
                        <Paragraph className="text-slate-500 text-sm mb-0">
                          {addr.detail_address}, {addr.ward}, {addr.district}, {addr.province}
                        </Paragraph>
                      </div>
                    </Radio>
                  ))}
                </Radio.Group>
              ) : (
                <div className="text-center py-6 bg-slate-50 rounded-xl">
                  <Text type="secondary" className="block mb-4">Bạn chưa có địa chỉ giao hàng nào</Text>
                  <Button type="primary" onClick={() => navigate('/user/address')} icon={<EnvironmentOutlined />}>
                    Thêm địa chỉ mới
                  </Button>
                </div>
              )}
            </Card>

            {/* Products Preview */}
            <Card className="rounded-2xl shadow-sm border-slate-100 overflow-hidden">
              <Title level={4} className="!mb-6 font-bold">Sản phẩm đã chọn</Title>
              <div className="divide-y divide-slate-50">
                {selectedProducts.map(item => (
                  <div key={item.variant_id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden border border-slate-100">
                      <img src={item.product_image} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <Title level={5} className="!m-0 !text-sm leading-tight line-clamp-1">{item.product_name}</Title>
                      <div className="flex justify-between items-center mt-2">
                        <Text type="secondary" className="text-xs">Phân loại: {item.variant_name || 'Mặc định'}</Text>
                        <Text className="text-xs">x{item.quantity}</Text>
                        <Text className="font-bold">{formatPrice(item.price * item.quantity)}</Text>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Payment Method */}
            <Card className="rounded-2xl shadow-sm border-slate-100 overflow-hidden">
              <div className="flex items-center gap-3 mb-6">
                <CreditCardOutlined className="text-xl text-primary" />
                <Title level={4} className="!m-0 font-bold">Phương thức thanh toán</Title>
              </div>
              <Radio.Group 
                className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4" 
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {[
                  { value: PaymentMethod.COD, label: 'Thanh toán khi nhận hàng (COD)', img: 'https://cdn-icons-png.flaticon.com/512/6491/6491490.png' },
                  { value: PaymentMethod.VNPAY, label: 'Ví điện tử VNPAY', img: 'https://vnpay.vn/wp-content/uploads/2020/07/logo-vnpay.png' },
                  { value: PaymentMethod.MOMO, label: 'Ví MoMo', img: 'https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png' },
                  { value: PaymentMethod.STRIPE, label: 'Thẻ Quốc tế (Stripe)', img: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg' },
                ].map(method => (
                  <Radio 
                    key={method.value} 
                    value={method.value} 
                    className={`p-4 rounded-xl border m-0 flex items-center transition-all ${paymentMethod === method.value ? 'border-primary bg-orange-50/30' : 'border-slate-100'}`}
                  >
                    <div className="flex items-center gap-3 ml-2">
                      <div className="w-8 h-8 flex items-center justify-center">
                        <img src={method.img} className="max-w-full max-h-full object-contain" />
                      </div>
                      <span className="font-medium text-slate-700">{method.label}</span>
                    </div>
                  </Radio>
                ))}
              </Radio.Group>
            </Card>
          </div>
        </Col>

        {/* Right: Summary */}
        <Col xs={24} lg={8}>
          <div className="sticky top-24 space-y-6">
            <Card className="rounded-2xl shadow-md border-none overflow-hidden bg-slate-900 text-white">
              <Title level={4} className="!mb-8 font-bold !text-white">Chi tiết đơn hàng</Title>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Text className="text-slate-400">Tổng tiền hàng</Text>
                  <Text className="font-bold !text-white">{formatPrice(totalProductAmount)}</Text>
                </div>
                <div className="flex justify-between">
                  <Text className="text-slate-400">Phí vận chuyển</Text>
                  <Text className="text-green-400 font-bold">Miễn phí</Text>
                </div>
                <div className="flex justify-between pb-4">
                  <Text className="text-slate-400">Giảm giá voucher</Text>
                  <Text className="text-red-400 font-bold">- {formatPrice(0)}</Text>
                </div>
                
                <Divider className="border-slate-800 my-2" />
                
                <div className="flex justify-between items-end mb-10 pt-4">
                  <Text className="font-bold text-lg !text-white">Tổng thanh toán</Text>
                  <div className="text-right">
                    <Title level={2} className="!m-0 !text-primary !font-black leading-none">
                      {formatPrice(totalAmount)}
                    </Title>
                  </div>
                </div>

                <Button 
                  type="primary" 
                  size="large" 
                  block 
                  className="h-14 font-black text-lg rounded-xl border-none shadow-xl shadow-orange-900/20"
                  onClick={handlePlaceOrder}
                  loading={isSubmitting}
                >
                  ĐẶT HÀNG NGAY
                </Button>
                
                <div className="flex items-center justify-center gap-2 mt-6 py-2 text-slate-500 border border-slate-800 rounded-lg">
                  <SafetyCertificateOutlined className="text-primary" />
                  <span className="text-[10px] uppercase tracking-widest font-bold">Thanh toán bảo mật 100%</span>
                </div>
              </div>
            </Card>

            <div className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <SafetyCertificateOutlined className="text-blue-500 text-xl" />
                </div>
                <div>
                  <Title level={5} className="!m-0 !text-sm font-bold">OpenMarket Đảm Bảo</Title>
                  <Text className="text-xs text-slate-500 leading-relaxed block mt-1">
                    Số tiền thanh toán sẽ được giữ lại cho đến khi bạn xác nhận đã nhận hàng và hài lòng với sản phẩm.
                  </Text>
                </div>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default CheckoutPage;
