import { Button, Typography, Row, Col, Checkbox, InputNumber, Divider, Card, Empty, Space, message, Tag } from 'antd';
import { DeleteOutlined, ShoppingCartOutlined, ShopOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useState } from 'react';

const { Title, Text } = Typography;

const getFullImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, updateQuantity, removeItem, isLoading } = useCart();
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handleToggleSelect = (variantId: string) => {
    setSelectedItems(prev => 
      prev.includes(variantId) ? prev.filter(id => id !== variantId) : [...prev, variantId]
    );
  };

  const handleSelectAll = (e: any) => {
    if (e.target.checked && cart) {
      setSelectedItems(cart.items.map(item => item.variant_id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleDelete = async (variantId: string) => {
    try {
      await removeItem(variantId);
      message.success('Đã xóa sản phẩm khỏi giỏ hàng');
    } catch (error) {
      message.error('Xóa sản phẩm thất bại');
    }
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      message.warning('Vui lòng chọn ít nhất một sản phẩm để thanh toán');
      return;
    }
    // Lưu các item được chọn vào state hoặc session để trang checkout sử dụng
    navigate('/checkout', { state: { selectedVariantIds: selectedItems } });
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto py-20 px-4">
        <Card className="rounded-3xl shadow-sm border-slate-100 p-10 text-center">
          <Empty
            image={<ShoppingCartOutlined className="text-6xl text-slate-200" />}
            description={
              <div className="space-y-4">
                <Title level={4}>Giỏ hàng của bạn còn trống</Title>
                <Text type="secondary">Hãy khám phá hàng ngàn sản phẩm hấp dẫn tại OpenMarket nhé!</Text>
              </div>
            }
          >
            <Button type="primary" size="large" onClick={() => navigate('/')} className="h-12 px-10 font-bold rounded-xl mt-4">
              Mua sắm ngay
            </Button>
          </Empty>
        </Card>
      </div>
    );
  }

  const selectedProducts = cart.items.filter(item => selectedItems.includes(item.variant_id));
  const totalAmount = selectedProducts.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/" className="text-slate-400 hover:text-primary transition-colors">
          <ArrowLeftOutlined className="text-xl" />
        </Link>
        <Title level={2} className="!m-0 font-black tracking-tight">Giỏ hàng của tôi</Title>
        <Tag color="orange" className="rounded-full px-3 py-0.5 border-none font-bold">
          {cart.items.length} sản phẩm
        </Tag>
      </div>

      <Row gutter={[24, 24]}>
        {/* Left: Cart Items */}
        <Col xs={24} lg={16}>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Header Table */}
            <div className="hidden md:flex items-center p-4 bg-slate-50 border-b border-slate-100 text-slate-500 font-bold text-xs uppercase tracking-wider">
              <div className="w-12 text-center">
                <Checkbox 
                  onChange={handleSelectAll} 
                  checked={selectedItems.length === cart.items.length && cart.items.length > 0} 
                />
              </div>
              <div className="flex-1 pl-4">Sản phẩm</div>
              <div className="w-32 text-center">Đơn giá</div>
              <div className="w-32 text-center">Số lượng</div>
              <div className="w-32 text-center">Số tiền</div>
              <div className="w-12 text-center"></div>
            </div>

            {/* Items List */}
            <div className="divide-y divide-slate-50">
              {cart.items.map((item) => (
                <div key={item.variant_id} className="flex flex-wrap items-center p-4 md:p-6 group hover:bg-slate-50/50 transition-colors">
                  <div className="w-8 md:w-12 text-center">
                    <Checkbox 
                      checked={selectedItems.includes(item.variant_id)}
                      onChange={() => handleToggleSelect(item.variant_id)}
                    />
                  </div>
                  
                  <div className="flex flex-1 items-center gap-4 pl-2 md:pl-4">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-100">
                      <img src={getFullImageUrl(item.product_image)} alt={item.product_name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Title level={5} className="!m-0 !mb-1 text-sm md:text-base leading-snug line-clamp-2 hover:text-primary transition-colors">
                        <Link to={`/products/${item.id}`}>{item.product_name}</Link>
                      </Title>
                      <Space wrap>
                        <Tag color="blue" className="rounded-md border-none text-[10px]">{item.variant_name || 'Mặc định'}</Tag>
                        <Text type="secondary" className="text-xs">Còn lại: {item.stock}</Text>
                      </Space>
                    </div>
                  </div>

                  {/* Price info for mobile */}
                  <div className="w-full md:hidden flex justify-between items-center mt-4 pl-12">
                    <div className="flex flex-col">
                      <Text type="secondary" className="text-xs">Đơn giá</Text>
                      <Text className="font-bold text-primary">{formatPrice(item.price)}</Text>
                    </div>
                    <InputNumber 
                      min={1} 
                      max={item.stock} 
                      value={item.quantity} 
                      onChange={(val) => updateQuantity(item.variant_id, val || 1)}
                      className="rounded-lg w-24"
                    />
                  </div>

                  {/* Desktop Columns */}
                  <div className="hidden md:block w-32 text-center font-bold text-slate-700">
                    {formatPrice(item.price)}
                  </div>
                  <div className="hidden md:block w-32 text-center">
                    <InputNumber 
                      min={1} 
                      max={item.stock} 
                      value={item.quantity} 
                      onChange={(val) => updateQuantity(item.variant_id, val || 1)}
                      className="rounded-lg w-20"
                    />
                  </div>
                  <div className="hidden md:block w-32 text-center font-black text-primary">
                    {formatPrice(item.price * item.quantity)}
                  </div>
                  <div className="w-12 text-center">
                    <Button 
                      type="text" 
                      danger 
                      icon={<DeleteOutlined />} 
                      onClick={() => handleDelete(item.variant_id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Col>

        {/* Right: Summary */}
        <Col xs={24} lg={8}>
          <div className="sticky top-24 space-y-6">
            <Card className="rounded-2xl shadow-sm border-slate-100 overflow-hidden">
              <Title level={4} className="!mb-6 font-bold">Tóm tắt đơn hàng</Title>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Text className="text-slate-500">Tạm tính ({selectedItems.length} sản phẩm)</Text>
                  <Text className="font-bold">{formatPrice(totalAmount)}</Text>
                </div>
                <div className="flex justify-between">
                  <Text className="text-slate-500">Phí vận chuyển</Text>
                  <Text className="text-green-500 font-bold">Miễn phí</Text>
                </div>
                <div className="flex justify-between">
                  <Text className="text-slate-500">Giảm giá</Text>
                  <Text className="text-red-500 font-bold">- {formatPrice(0)}</Text>
                </div>
                
                <Divider className="my-4 border-slate-100" />
                
                <div className="flex justify-between items-end mb-8">
                  <Text className="font-bold text-lg">Tổng cộng</Text>
                  <div className="text-right">
                    <Title level={2} className="!m-0 text-primary !font-black leading-none">
                      {formatPrice(totalAmount)}
                    </Title>
                    <Text type="secondary" className="text-[10px] uppercase tracking-widest">(Đã bao gồm VAT nếu có)</Text>
                  </div>
                </div>

                <Button 
                  type="primary" 
                  size="large" 
                  block 
                  className="h-14 font-black text-lg rounded-xl shadow-lg shadow-orange-200 border-none"
                  onClick={handleCheckout}
                  disabled={selectedItems.length === 0}
                >
                  THANH TOÁN NGAY
                </Button>
              </div>
            </Card>

            <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
              <div className="flex gap-3">
                <ShopOutlined className="text-2xl text-primary mt-1" />
                <div>
                  <Title level={5} className="!m-0 !mb-1 text-sm">Chính sách mua hàng</Title>
                  <Text className="text-xs text-slate-600 block">Đảm bảo hàng chính hãng và quyền lợi đổi trả trong 7 ngày.</Text>
                </div>
              </div>
            </div>
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default CartPage;
