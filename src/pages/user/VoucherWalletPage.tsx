import { Card, Typography, Row, Col, Tag, Button, Empty, Space, Tabs } from 'antd';
import { TagOutlined, ClockCircleOutlined, ShopOutlined, ShareAltOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

const VoucherWalletPage = () => {
  const tabs = [
    { key: 'all', label: 'Tất cả' },
    { key: 'opem', label: 'OpenMarket' },
    { key: 'shop', label: 'Shop' },
    { key: 'shipping', label: 'Vận chuyển' },
  ];

  const mockVouchers = [
    {
      id: 'V1',
      code: 'OPEN50',
      title: 'Giảm 50.000 đ',
      desc: 'Cho đơn hàng từ 500.000 đ',
      expiry: '25/03/2026',
      type: 'opem',
      percent: 0,
    },
    {
      id: 'V2',
      code: 'FREESHIP',
      title: 'Miễn phí vận chuyển',
      desc: 'Giảm tối đa 15.000 đ',
      expiry: '31/03/2026',
      type: 'shipping',
      percent: 100,
    },
    {
      id: 'V3',
      code: 'TECH10',
      title: 'Giảm 10%',
      desc: 'Áp dụng cho các sản phẩm công nghệ',
      expiry: '01/04/2026',
      type: 'shop',
      percent: 10,
    },
  ];

  const getCardColor = (type: string) => {
    switch (type) {
      case 'opem': return 'from-primary to-orange-400';
      case 'shipping': return 'from-blue-400 to-cyan-400';
      case 'shop': return 'from-purple-400 to-indigo-400';
      default: return 'from-slate-400 to-slate-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={3} className="!m-0 font-black">Kho Voucher</Title>
        <Button icon={<TagOutlined />}>Tìm thêm mã giảm giá</Button>
      </div>

      <Tabs items={tabs} className="mb-4" />

      <Row gutter={[24, 24]}>
        {mockVouchers.map((v) => (
          <Col key={v.id} xs={24} lg={12}>
            <Card className="rounded-2xl border-none shadow-sm overflow-hidden p-0 h-full group">
              <div className="flex">
                {/* Left part - Icon/Brand */}
                <div className={`w-32 bg-gradient-to-br ${getCardColor(v.type)} flex flex-col items-center justify-center p-4 text-white shrink-0 relative`}>
                  <div className="text-2xl mb-1"><TagOutlined /></div>
                  <Text className="text-white text-[10px] uppercase font-bold text-center">{v.type === 'opem' ? 'OpenMarket' : v.type === 'shipping' ? 'Freeship' : 'Shop Voucher'}</Text>
                  {/* Decorative circles */}
                  <div className="absolute top-1/2 left-[-6px] translate-y-[-50%] w-3 h-3 bg-slate-50 rounded-full" />
                  <div className="absolute top-1/2 right-[-6px] translate-y-[-50%] w-3 h-3 bg-white rounded-full" />
                </div>

                {/* Right part - Info */}
                <div className="flex-1 p-4 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start">
                      <Title level={5} className="!m-0 !leading-tight">{v.title}</Title>
                      <Button type="text" size="small" icon={<ShareAltOutlined />} className="text-slate-400" />
                    </div>
                    <Text className="text-xs text-slate-500">{v.desc}</Text>
                  </div>
                  
                  <div className="flex justify-between items-end mt-4 pt-4 border-t border-slate-50">
                    <div className="flex flex-col">
                      <Text type="secondary" className="text-[10px] flex items-center gap-1"><ClockCircleOutlined /> HSD: {v.expiry}</Text>
                      <Text strong className="text-primary text-xs mt-1">Mã: {v.code}</Text>
                    </div>
                    <Button type="primary" size="small" className="rounded-lg text-xs font-bold shadow-sm">Dùng ngay</Button>
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default VoucherWalletPage;
