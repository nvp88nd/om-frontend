import { Button, Typography, Row, Col, Divider, Card, Radio, Space, message, Tag, Breadcrumb, Input, Select, AutoComplete } from 'antd';
import {
  EnvironmentOutlined,
  CreditCardOutlined,
  SafetyCertificateOutlined,
  ArrowLeftOutlined,
  TagOutlined,
  ShopOutlined,
  TruckOutlined,
} from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useState, useEffect, useMemo } from 'react';
import { userApi, orderApi, promotionApi } from '@/services';
import type { UserAddress, CreateOrderPayload, Promotion, UserWallet } from '@/interfaces';
import { PaymentMethod } from '@/interfaces/order.interface';
import { PromotionType, PromotionDiscountType } from '@/interfaces/promotion.interface';

const { Title, Text, Paragraph } = Typography;

const getFullImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};

type CheckoutItem = {
  variant_id: string;
  product_id?: string;
  quantity: number;
  product_name: string;
  product_image?: string;
  variant_name?: string;
  price: number;
  product?: any;
  shop_id?: string;
  shop_name?: string;
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, refreshCart } = useCart();
  const selectedVariantIds = useMemo(() => (location.state?.selectedVariantIds as string[]) || [], [location.state]);
  const selectedItemsState = useMemo(() => (location.state?.selectedItems as CheckoutItem[]) || [], [location.state]);

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.COD);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Voucher state
  const [appliedVouchers, setAppliedVouchers] = useState<Record<string, { code: string; discount: number; promotion_id: string }>>({});
  const [systemVoucherInput, setSystemVoucherInput] = useState('');
  const [shopVoucherInputs, setShopVoucherInputs] = useState<Record<string, string>>({});
  const [isValidatingVoucher, setIsValidatingVoucher] = useState(false);

  // Owned vouchers for autocomplete
  const [mySystemVouchers, setMySystemVouchers] = useState<Promotion[]>([]);
  const [myShopVouchers, setMyShopVouchers] = useState<Record<string, Promotion[]>>({});

  const [shippingFees, setShippingFees] = useState<Record<string, number>>({});
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);

  const selectedProducts = useMemo(() => {
    return selectedItemsState.length > 0
      ? selectedItemsState
      : cart?.items.filter(item => selectedVariantIds.includes(item.variant_id)) || [];
  }, [selectedItemsState, cart, selectedVariantIds]);

  const shopGroups = useMemo(() => {
    const groups: Record<string, { shop_id: string; shop_name: string; items: any[]; subtotal: number }> = {};
    selectedProducts.forEach((item: any) => {
      const shopId = item.product?.shop?.id || item.shop_id || 'unknown';
      const shopName = item.product?.shop?.name || item.shop_name || 'Cửa hàng';

      if (!groups[shopId]) {
        groups[shopId] = { shop_id: shopId, shop_name: shopName, items: [], subtotal: 0 };
      }
      groups[shopId].items.push(item);
      groups[shopId].subtotal += item.price * item.quantity;
    });
    return groups;
  }, [selectedProducts]);

  // Fetch owned system vouchers
  useEffect(() => {
    const fetchSystemVouchers = async () => {
      try {
        const vouchers = await promotionApi.getMySystemVouchers();
        setMySystemVouchers(vouchers);
      } catch (error) {
        console.error('Error fetching system vouchers:', error);
      }
    };
    fetchSystemVouchers();
  }, []);

  // Fetch owned shop vouchers
  useEffect(() => {
    const fetchShopVouchers = async () => {
      const shopIds = Object.keys(shopGroups);
      if (shopIds.length === 0) return;

      const shopVouchersMap: Record<string, Promotion[]> = {};
      await Promise.all(
        shopIds.map(async (id) => {
          try {
            const vouchers = await promotionApi.getMyShopVouchers(id);
            shopVouchersMap[id] = vouchers;
          } catch (error) {
            console.error(`Error fetching vouchers for shop ${id}:`, error);
          }
        })
      );
      console.log('🛍️ Voucher SHOP:', shopVouchersMap);
      setMyShopVouchers(shopVouchersMap);
    };
    fetchShopVouchers();
  }, [shopGroups]);

  // Calculate shipping fees when address or products change
  useEffect(() => {
    if (!selectedAddressId || Object.keys(shopGroups).length === 0) {
      setShippingFees(prev => Object.keys(prev).length === 0 ? prev : {});
      return;
    }

    const calculateShipping = async () => {
      setIsCalculatingShipping(true);
      try {
        const shopsData = Object.values(shopGroups).map(group => ({
          shop_id: group.shop_id,
          item_count: group.items.length,
          subtotal: group.subtotal
        }));

        const response = await orderApi.calculateShipping({
          shops: shopsData,
          address_id: selectedAddressId
        });

        const fees: Record<string, number> = {};
        for (const [shopId, fee] of Object.entries(response.by_shop)) {
          fees[shopId] = fee.total_fee;
        }
        setShippingFees(fees);
      } catch (error) {
        console.error('Error calculating shipping:', error);
        setShippingFees({});
      } finally {
        setIsCalculatingShipping(false);
      }
    };

    calculateShipping();
  }, [selectedAddressId, shopGroups]);

  useEffect(() => {
    if (selectedVariantIds.length === 0 && selectedItemsState.length === 0) {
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

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const wallet = await userApi.getWallet({ page: 1, limit: 1 });
        setWalletBalance(Number(wallet.balance || 0));
      } catch (error) {
        setWalletBalance(null);
      }
    };

    fetchWallet();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const totalProductAmount = selectedProducts.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const totalDiscount = useMemo(() => {
    return Object.values(appliedVouchers).reduce((sum, v) => sum + v.discount, 0);
  }, [appliedVouchers]);

  const totalShippingFee = Object.values(shippingFees).reduce((sum, fee) => sum + fee, 0);
  const totalAmount = Math.max(0, totalProductAmount + totalShippingFee - totalDiscount);
  const isWalletPayment = paymentMethod === PaymentMethod.WALLET;
  const isWalletInsufficient = isWalletPayment && walletBalance !== null && walletBalance < totalAmount;

  const handleApplySystemVoucher = async () => {
    const code = systemVoucherInput.trim().toUpperCase();
    if (!code) return;

    if (appliedVouchers['system']?.code === code) {
      message.warning('Mã này đã được áp dụng');
      return;
    }

    setIsValidatingVoucher(true);
    try {
      const res = await promotionApi.validateVoucher(code, { subtotal: totalProductAmount });
      if (Number(res.promotion.type) !== PromotionType.SYSTEM) {
        message.error('Mã này không phải là voucher của sàn');
        return;
      }

      setAppliedVouchers(prev => ({
        ...prev,
        system: { code, discount: res.discount_amount, promotion_id: res.promotion.id }
      }));
      message.success('Đã áp dụng mã giảm giá hệ thống');
      setSystemVoucherInput('');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Lỗi khi áp dụng mã giảm giá');
    } finally {
      setIsValidatingVoucher(false);
    }
  };

  const handleApplyShopVoucher = async (shopId: string) => {
    const code = (shopVoucherInputs[shopId] || '').trim().toUpperCase();
    if (!code) return;

    if (appliedVouchers[shopId]?.code === code) {
      message.warning('Mã này đã được áp dụng cho shop này');
      return;
    }

    const group = shopGroups[shopId];
    if (!group) return;

    setIsValidatingVoucher(true);
    try {
      const productIds = group.items
        .map((it) => it.product_id || it.product?.id)
        .filter(Boolean)
        .join(',');

      const res = await promotionApi.validateVoucher(code, {
        subtotal: group.subtotal,
        shop_id: shopId,
        product_ids: productIds
      });

      if (Number(res.promotion.type) === PromotionType.SYSTEM) {
        message.error('Vui lòng nhập voucher của sàn ở phần thanh toán tổng');
        return;
      }

      setAppliedVouchers(prev => ({
        ...prev,
        [shopId]: { code, discount: res.discount_amount, promotion_id: res.promotion.id }
      }));
      message.success(`Đã áp dụng mã giảm giá cho ${group.shop_name}`);
      setShopVoucherInputs(prev => ({ ...prev, [shopId]: '' }));
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Mã giảm giá không hợp lệ hoặc không đủ điều kiện');
    } finally {
      setIsValidatingVoucher(false);
    }
  };

  const removeVoucher = (key: string) => {
    setAppliedVouchers(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      message.warning('Vui lòng chọn địa chỉ giao hàng');
      return;
    }

    if (paymentMethod === PaymentMethod.WALLET && walletBalance !== null && walletBalance < totalAmount) {
      message.warning('Số dư ví không đủ để thanh toán đơn hàng này');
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
        shipping_address_id: selectedAddressId,
        promotion_codes: Object.values(appliedVouchers).map(v => v.code)
      };

      await orderApi.createOrder(payload);
      message.success('Đặt hàng thành công!');
      await refreshCart();
      navigate('/user/orders');
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Đặt hàng thất bại. Vui lòng thử lại!');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderVoucherOption = (promo: Promotion) => ({
    value: promo.code,
    label: (
      <div className="flex flex-col py-1">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-800">{promo.code}</span>
          <Tag color="orange" className="m-0 text-[10px]">
            {Number(promo.discount_type) === PromotionDiscountType.PERCENTAGE
              ? `Giảm ${promo.discount_value}%`
              : `Giảm ${formatPrice(promo.discount_value)}`}
          </Tag>
        </div>
        {promo.min_order_value && (
          <span className="text-[10px] text-slate-400 mt-1">Đơn tối thiểu {formatPrice(promo.min_order_value)}</span>
        )}
      </div>
    )
  });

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

            {/* Products Grouped by Shop */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 px-1">
                <Title level={4} className="!m-0 font-bold">Sản phẩm đã chọn</Title>
                <Tag className="rounded-full">{selectedProducts.length} sản phẩm</Tag>
              </div>

              {Object.values(shopGroups).map(group => (
                <Card key={group.shop_id} className="rounded-2xl shadow-sm border-slate-100 overflow-hidden" bodyStyle={{ padding: 0 }}>
                  <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShopOutlined className="text-slate-400" />
                      <span className="font-bold text-slate-800">{group.shop_name}</span>
                    </div>
                  </div>

                  <div className="px-6 divide-y divide-slate-50">
                    {group.items.map(item => (
                      <div key={item.variant_id} className="flex gap-4 py-4">
                        <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden border border-slate-100 flex-shrink-0">
                          <img src={getFullImageUrl(item.product_image)} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <Title level={5} className="!m-0 !text-sm leading-tight truncate">{item.product_name}</Title>
                          <div className="flex justify-between items-center mt-2">
                            <Text type="secondary" className="text-xs">Phân loại: {item.variant_name || 'Mặc định'}</Text>
                            <Text className="text-xs">x{item.quantity}</Text>
                            <Text className="font-bold text-slate-700">{formatPrice(item.price * item.quantity)}</Text>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-slate-50/30 px-6 py-4 border-t border-slate-50">
                    <div className="space-y-4">
                      {/* Shop Shipping */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-500 text-xs">
                          <TruckOutlined />
                          <span>Phí vận chuyển ({group.items.length} sản phẩm)</span>
                        </div>
                        <Text className="font-medium">
                          {isCalculatingShipping ? 'Đang tính...' : formatPrice(shippingFees[group.shop_id] || 0)}
                        </Text>
                      </div>

                      {/* Shop Voucher */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-dashed border-slate-200">
                        <div className="flex items-center gap-2">
                          <TagOutlined className="text-primary" />
                          <span className="text-sm font-medium">Voucher của Shop</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {appliedVouchers[group.shop_id] ? (
                            <div className="flex items-center gap-2 bg-orange-50 border border-orange-100 px-3 py-1 rounded-full">
                              <span className="text-xs font-bold text-primary">{appliedVouchers[group.shop_id].code}</span>
                              <span className="text-[10px] text-orange-600">- {formatPrice(appliedVouchers[group.shop_id].discount)}</span>
                              <Button
                                type="text"
                                size="small"
                                className="h-auto p-0 text-slate-400 hover:text-red-500"
                                onClick={() => removeVoucher(group.shop_id)}
                              >
                                ✕
                              </Button>
                            </div>
                          ) : (
                            <Space.Compact className="w-full sm:w-auto">
                              <Select
                                size="small"
                                className="text-xs w-48"
                                placeholder="Chọn mã giảm giá"
                                allowClear
                                showSearch
                                options={(myShopVouchers[group.shop_id] || []).map(renderVoucherOption)}
                                value={shopVoucherInputs[group.shop_id] || undefined}
                                onChange={val => setShopVoucherInputs(prev => ({ ...prev, [group.shop_id]: val || '' }))}
                                filterOption={(inputValue, option) =>
                                  String(option?.value || '').toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
                                }
                              />
                              <Button
                                size="small"
                                type="primary"
                                loading={isValidatingVoucher}
                                onClick={() => handleApplyShopVoucher(group.shop_id)}
                              >
                                Áp dụng
                              </Button>
                            </Space.Compact>
                          )}
                        </div>
                      </div>

                      {/* Shop Subtotal */}
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm text-slate-600">Tổng cộng shop:</span>
                        <Text className="text-primary font-bold text-lg">
                          {formatPrice(group.subtotal + (shippingFees[group.shop_id] || 0) - (appliedVouchers[group.shop_id]?.discount || 0))}
                        </Text>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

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
                  { value: PaymentMethod.WALLET, label: 'Ví OpenMarket', img: 'https://cdn-icons-png.flaticon.com/512/2331/2331948.png' },
                  // { value: PaymentMethod.VNPAY, label: 'Ví điện tử VNPAY', img: 'https://vnpay.vn/wp-content/uploads/2020/07/logo-vnpay.png' },
                  // { value: PaymentMethod.MOMO, label: 'Ví MoMo', img: 'https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png' },
                  // { value: PaymentMethod.STRIPE, label: 'Thẻ Quốc tế (Stripe)', img: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg' },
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
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <div className="flex items-center justify-between gap-3">
                  <span>Số dư ví hiện tại</span>
                  <span className="font-bold text-slate-900">
                    {walletBalance === null ? 'Chưa tải' : formatPrice(walletBalance)}
                  </span>
                </div>
                <div className="mt-1 text-xs">
                  Khi chọn <span className="font-semibold">Ví OpenMarket</span>, hệ thống sẽ trừ tiền trực tiếp từ ví của bạn.
                </div>
                {isWalletInsufficient && (
                  <div className="mt-2 text-xs font-semibold text-red-500">
                    Số dư ví không đủ để thanh toán tổng cộng {formatPrice(totalAmount)}.
                  </div>
                )}
              </div>
            </Card>
          </div>
        </Col>

        {/* Right: Summary */}
        <Col xs={24} lg={8}>
          <div className="sticky top-24 space-y-6">
            {/* System Voucher Section */}
            <Card className="rounded-2xl shadow-sm border-slate-100 overflow-hidden">
              <div className="flex items-center gap-3 mb-4">
                <TagOutlined className="text-xl text-primary" />
                <Title level={4} className="!m-0 font-bold">Voucher sàn</Title>
              </div>
              <div className="space-y-4">
                <Space.Compact className="w-full">
                  <Select
                    className="w-full"
                    placeholder="Chọn mã giảm giá sàn"
                    allowClear
                    showSearch
                    options={mySystemVouchers.map(renderVoucherOption)}
                    value={systemVoucherInput || undefined}
                    onChange={val => setSystemVoucherInput(val || '')}
                    disabled={isValidatingVoucher}
                    filterOption={(inputValue, option) =>
                      String(option?.value || '').toUpperCase().indexOf(inputValue.toUpperCase()) !== -1
                    }
                  />
                  <Button
                    type="primary"
                    onClick={() => void handleApplySystemVoucher()}
                    loading={isValidatingVoucher}
                  >
                    Áp dụng
                  </Button>
                </Space.Compact>

                {appliedVouchers['system'] && (
                  <div className="space-y-2 pt-2">
                    <Text type="secondary" className="text-xs uppercase font-bold tracking-wider">Voucher sàn đã áp dụng:</Text>
                    <div className="flex items-center justify-between bg-orange-50 border border-orange-100 p-2 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Tag color="orange" className="m-0 font-bold">{appliedVouchers['system'].code}</Tag>
                        <Text className="text-xs text-orange-600">Giảm {formatPrice(appliedVouchers['system'].discount)}</Text>
                      </div>
                      <Button
                        type="text"
                        size="small"
                        danger
                        className="text-[10px] p-0 h-auto"
                        onClick={() => removeVoucher('system')}
                      >
                        Gỡ bỏ
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Card className="rounded-2xl shadow-md border-none overflow-hidden bg-slate-900 text-white">
              <Title level={4} className="!mb-8 font-bold !text-white">Chi tiết đơn hàng</Title>

              <div className="space-y-4">
                <div className="flex justify-between">
                  <Text className="text-slate-400">Tổng tiền hàng</Text>
                  <Text className="font-bold !text-white">{formatPrice(totalProductAmount)}</Text>
                </div>
                <div className="flex justify-between">
                  <Text className="text-slate-400">Phí vận chuyển</Text>
                  {isCalculatingShipping ? (
                    <Text className="text-slate-300 text-sm">Đang tính...</Text>
                  ) : totalShippingFee > 0 ? (
                    <Text className="text-orange-400 font-bold">{formatPrice(totalShippingFee)}</Text>
                  ) : (
                    <Text className="text-green-400 font-bold">Miễn phí</Text>
                  )}
                </div>
                <div className="flex justify-between">
                  <Text className="text-slate-400">Giảm giá voucher</Text>
                  <Text className="text-red-400 font-bold">- {formatPrice(totalDiscount)}</Text>
                </div>
                {paymentMethod === PaymentMethod.WALLET && (
                  <div className="flex justify-between">
                    <Text className="text-slate-400">Phương thức</Text>
                    <Text className={isWalletInsufficient ? 'text-red-400 font-bold' : 'text-green-400 font-bold'}>
                      Ví OpenMarket
                    </Text>
                  </div>
                )}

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
                  disabled={isWalletInsufficient}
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
  )
}
export default CheckoutPage;
