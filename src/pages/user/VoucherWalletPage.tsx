import { ClockCircleOutlined, ShareAltOutlined, TagOutlined } from '@ant-design/icons';
import { Button, Card, Col, Empty, Row, Tabs, Typography, message } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { promotionApi } from '@/services';
import type { Promotion } from '@/interfaces/promotion.interface';

const { Title, Text } = Typography;

const VoucherWalletPage = () => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const fetchPromotions = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await promotionApi.getActivePromotions();
      setPromotions(data ?? []);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách voucher');
      setPromotions([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPromotions();
  }, [fetchPromotions]);

  const tabs = [
    { key: 'all', label: 'Tất cả' },
    { key: '3', label: 'Hệ thống' },
    { key: '2', label: 'Cửa hàng' },
    { key: '1', label: 'Sản phẩm' },
  ];

  const getCardColor = (type: number) => {
    if (type === 3) return 'from-orange-500 to-yellow-500';
    if (type === 2) return 'from-blue-500 to-cyan-500';
    if (type === 1) return 'from-purple-500 to-indigo-500';
    return 'from-slate-400 to-slate-500';
  };

  const getTypeLabel = (type: number) => {
    if (type === 3) return 'Hệ thống';
    if (type === 2) return 'Cửa hàng';
    if (type === 1) return 'Sản phẩm';
    return 'Voucher';
  };

  const filteredPromotions = useMemo(() => {
    if (activeTab === 'all') return promotions;
    return promotions.filter((item) => String(item.type) === activeTab);
  }, [promotions, activeTab]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={3} className="!m-0 font-black">Kho Voucher</Title>
        <Button icon={<TagOutlined />} onClick={fetchPromotions} loading={isLoading}>Làm mới voucher</Button>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} className="mb-4" />

      <Row gutter={[24, 24]}>
        {filteredPromotions.length === 0 && !isLoading ? (
          <Col span={24}>
            <Card className="rounded-2xl border-none shadow-sm py-10">
              <Empty description="Chưa có voucher khả dụng" />
            </Card>
          </Col>
        ) : (
          filteredPromotions.map((promotion) => (
            <Col key={promotion.id} xs={24}>
              <Card className="rounded-2xl border-none shadow-sm overflow-hidden p-0 h-full group" loading={isLoading}>
                <div className="flex">
                  <div className={`w-32 bg-gradient-to-br ${getCardColor(Number(promotion.type))} flex flex-col items-center justify-center p-4 text-white shrink-0 relative`}>
                    <div className="text-2xl mb-1"><TagOutlined /></div>
                    <Text className="text-white text-[10px] uppercase font-bold text-center">{getTypeLabel(Number(promotion.type))}</Text>
                    <div className="absolute top-1/2 left-[-6px] translate-y-[-50%] w-3 h-3 bg-slate-50 rounded-full" />
                    <div className="absolute top-1/2 right-[-6px] translate-y-[-50%] w-3 h-3 bg-white rounded-full" />
                  </div>

                  <div className="flex-1 p-4 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex justify-between items-start">
                        <Title level={5} className="!m-0 !leading-tight">{promotion.name}</Title>
                        <Button type="text" size="small" icon={<ShareAltOutlined />} className="text-slate-400" />
                      </div>
                      <Text className="text-xs text-slate-500">Giảm {Number(promotion.discount_value)}% cho đơn hợp lệ</Text>
                    </div>

                    <div className="flex flex-col">
                      <Text type="secondary" className="flex items-center gap-1">
                        <ClockCircleOutlined />
                        HSD: {promotion.end_at ? new Date(promotion.end_at).toLocaleDateString('vi-VN') : '-'}
                      </Text>
                      <Text strong className="text-primary text-xs mt-1">ID: {promotion.id}</Text>
                      <Button type="primary" size="small" className="rounded-lg text-xs font-bold shadow-sm w-40 mt-2">
                        Dùng ngay
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          ))
        )}
      </Row>
    </div>
  );
};

export default VoucherWalletPage;