import { ClockCircleOutlined, CopyOutlined, TagOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Card, Col, Empty, Row, Tabs, Typography, message, Tag } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Promotion } from '@/interfaces/promotion.interface';
import { PromotionType, PromotionDiscountType } from '@/interfaces/promotion.interface';
import { promotionApi } from '@/services';

const { Title, Text } = Typography;

const getErrorMessage = (error: unknown, fallback: string) => {
  if (error && typeof error === 'object' && 'message' in error) {
    const messageValue = (error as { message?: unknown }).message;
    if (typeof messageValue === 'string') {
      return messageValue;
    }
  }
  return fallback;
};

const VoucherWalletPage = () => {
  const [myVouchers, setMyVouchers] = useState<Promotion[]>([]);
  const [activePromotions, setActivePromotions] = useState<Promotion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('my');

  const fetchMyVouchers = useCallback(async () => {
    try {
      const data = await promotionApi.getMyVouchers();
      setMyVouchers(data ?? []);
    } catch (error: unknown) {
      console.error(getErrorMessage(error, 'Không thể tải danh sách voucher của bạn'));
    }
  }, []);

  const fetchActivePromotions = useCallback(async () => {
    try {
      const data = await promotionApi.getActivePromotions();
      setActivePromotions(data ?? []);
    } catch (error: unknown) {
      console.error(getErrorMessage(error, 'Không thể tải danh sách voucher khả dụng'));
    }
  }, []);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchMyVouchers(), fetchActivePromotions()]);
    setIsLoading(false);
  }, [fetchMyVouchers, fetchActivePromotions]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const tabs = [
    { key: 'my', label: 'Voucher của tôi' },
    { key: 'discover', label: 'Khám phá' },
  ];

  const getCardColor = (type: number) => {
    if (type === PromotionType.SYSTEM) return 'from-orange-500 to-yellow-500';
    if (type === PromotionType.SHOP) return 'from-blue-500 to-cyan-500';
    if (type === PromotionType.PRODUCT) return 'from-purple-500 to-indigo-500';
    return 'from-slate-400 to-slate-500';
  };

  const getTypeLabel = (type: number) => {
    if (type === PromotionType.SYSTEM) return 'Hệ thống';
    if (type === PromotionType.SHOP) return 'Cửa hàng';
    if (type === PromotionType.PRODUCT) return 'Sản phẩm';
    return 'Voucher';
  };

  const collectVoucher = async (id: string) => {
    try {
      await promotionApi.collect(id);
      message.success('Đã lưu voucher vào kho!');
      await fetchMyVouchers();
    } catch (error: unknown) {
      message.error(getErrorMessage(error, 'Không thể lưu voucher'));
    }
  };

  const copyCode = async (code?: string | null) => {
    if (!code) {
      message.info('Voucher này không yêu cầu mã');
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      message.success(`Đã sao chép mã ${code}`);
    } catch {
      message.error('Không thể sao chép mã voucher');
    }
  };

  const renderVoucherCard = (promotion: Promotion, isOwned: boolean) => (
    <Col key={promotion.id} xs={24} md={12}>
      <Card
        className="rounded-2xl border border-slate-100 shadow-sm overflow-hidden h-full group hover:shadow-md transition-all"
        styles={{ body: { padding: 0, height: '100%' } }}
        loading={isLoading}
      >
        <div className="flex h-full min-h-[140px]">
          <div
            className={`w-28 sm:w-32 bg-gradient-to-br ${getCardColor(Number(promotion.type))} flex flex-col items-center justify-center p-4 text-white shrink-0 relative`}
          >
            <div className="text-2xl mb-1">
              <TagOutlined />
            </div>
            <Text className="text-white text-[10px] uppercase font-bold text-center">
              {getTypeLabel(Number(promotion.type))}
            </Text>
            <div className="absolute top-1/2 left-[-6px] translate-y-[-50%] w-3 h-3 bg-white rounded-full border-r border-slate-100" />
            <div className="absolute top-1/2 right-[-6px] translate-y-[-50%] w-3 h-3 bg-white rounded-full border-l border-slate-100" />
          </div>

          <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
            <div className="space-y-1">
              <div className="flex justify-between items-start gap-2">
                <Title level={5} className="!m-0 !leading-tight flex-1 truncate" title={promotion.name}>
                  {promotion.name}
                </Title>
                {isOwned ? (
                  <Button
                    type="text"
                    size="small"
                    className="shrink-0"
                    icon={<CopyOutlined />}
                    onClick={() => void copyCode(promotion.code)}
                    title="Sao chép mã"
                  >
                    {promotion.code || 'Lưu'}
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    size="small"
                    className="shrink-0"
                    icon={<PlusOutlined />}
                    onClick={() => void collectVoucher(promotion.id)}
                  >
                    Lưu
                  </Button>
                )}
              </div>
              <Text className="text-xs text-slate-500 block truncate" title={`Giảm ${Number(promotion.discount_type) === PromotionDiscountType.FIXED_AMOUNT ? `${Number(promotion.discount_value).toLocaleString('vi-VN')}đ` : `${Number(promotion.discount_value)}%`}${promotion.min_order_value ? ` | Đơn tối thiểu ${Number(promotion.min_order_value).toLocaleString('vi-VN')}đ` : ''}`}>
                Giảm {Number(promotion.discount_type) === PromotionDiscountType.FIXED_AMOUNT 
                  ? `${Number(promotion.discount_value).toLocaleString('vi-VN')}đ` 
                  : `${Number(promotion.discount_value)}%`}
                {promotion.min_order_value ? ` | Đơn tối thiểu ${Number(promotion.min_order_value).toLocaleString('vi-VN')}đ` : ''}
              </Text>
            </div>

            <div className="flex flex-col mt-2">
              <Text type="secondary" className="flex items-center gap-1 text-[11px]">
                <ClockCircleOutlined />
                HSD: {promotion.end_at ? new Date(promotion.end_at).toLocaleDateString('vi-VN') : '-'}
              </Text>
              {isOwned && promotion.user_used_count !== undefined && (
                <Tag color={promotion.user_used_count >= (promotion.per_user_limit || Infinity) ? 'default' : 'success'} className="mt-1 w-fit text-[10px] px-1 py-0 border-none bg-green-50">
                  Sử dụng: {promotion.user_used_count} / {promotion.per_user_limit || '∞'}
                </Tag>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Col>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={3} className="!m-0 font-black">Kho Voucher</Title>
        <Button icon={<TagOutlined />} onClick={fetchData} loading={isLoading}>
          Làm mới
        </Button>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} className="mb-4" />

      <Row gutter={[16, 16]}>
        {activeTab === 'my' ? (
          myVouchers.length === 0 && !isLoading ? (
            <Col span={24}>
              <Card className="rounded-2xl border-none shadow-sm py-10 text-center">
                <Empty description="Bạn chưa lưu voucher nào" />
                <Button type="primary" onClick={() => setActiveTab('discover')} className="mt-4">
                  Khám phá ngay
                </Button>
              </Card>
            </Col>
          ) : (
            myVouchers.map((v) => renderVoucherCard(v, true))
          )
        ) : (
          activePromotions.length === 0 && !isLoading ? (
            <Col span={24}>
              <Card className="rounded-2xl border-none shadow-sm py-10">
                <Empty description="Chưa có voucher khả dụng để lưu" />
              </Card>
            </Col>
          ) : (
            activePromotions
              .filter(p => !myVouchers.some(mv => mv.id === p.id))
              .map((v) => renderVoucherCard(v, false))
          )
        )}
      </Row>
    </div>
  );
};

export default VoucherWalletPage;
