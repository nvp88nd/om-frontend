import ProductCard from '@/components/common/ProductCard';
import type { Product } from '@/interfaces';
import { productApi } from '@/services';
import {
  SafetyOutlined,
  ShareAltOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  TruckOutlined,
  VerifiedOutlined
} from '@ant-design/icons';
import { Avatar, Breadcrumb, Button, Card, Col, Divider, Empty, InputNumber, Rate, Row, Space, Tabs, Tag, Typography, message } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [activeImage, setActiveImage] = useState('');

  const fetchProductDetail = async () => {
    setIsLoading(true);
    try {
      if (id) {
        const data = await productApi.getProductById(id);
        setProduct(data);
        const mainImg = data.images.find(img => img.is_main)?.image_url || data.images[0]?.image_url;
        setActiveImage(mainImg || '');
        if (data.variants && data.variants.length > 0) {
          setSelectedVariant(data.variants[0]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch product');
      // Mock data for demo if API fails
      const mockProduct: any = {
        id: id,
        name: 'Điện thoại Smartphone X Pro - 256GB - Camera 108MP - Pin 5000mAh',
        base_price: 18500000,
        description: 'Sản phẩm cao cấp với hiệu năng mạnh mẽ, camera sắc nét và thời lượng pin ấn tượng...',
        images: [
          { image_url: 'https://picsum.photos/600/600?random=1', is_main: true },
          { image_url: 'https://picsum.photos/600/600?random=2' },
          { image_url: 'https://picsum.photos/600/600?random=3' },
        ],
        variants: [
          { id: 'v1', price: 18500000, stock: 50, attribute_value_ids: ['Đen'] },
          { id: 'v2', price: 19500000, stock: 20, attribute_value_ids: ['Trắng'] },
        ],
        status: 'APPROVED',
        shop_id: 'shop-123',
      };
      setProduct(mockProduct);
      setActiveImage(mockProduct.images[0].image_url);
      setSelectedVariant(mockProduct.variants[0]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetail();
    window.scrollTo(0, 0);
  }, [id]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const handleAddToCart = () => {
    message.success('Đã thêm sản phẩm vào giỏ hàng!');
  };

  const handleBuyNow = () => {
    navigate('/checkout');
  };

  if (isLoading) return <div className="py-20 text-center">Đang tải thông tin sản phẩm...</div>;
  if (!product) return <div className="py-20 text-center">Không tìm thấy sản phẩm.</div>;

  return (
    <div className="container mx-auto pb-20">
      <div className="py-4">
        <Breadcrumb items={[
          { title: <a href="/">Trang chủ</a> },
          { title: <a href="/products">Sản phẩm</a> },
          { title: product.name },
        ]} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <Row gutter={[40, 40]} className="p-6 md:p-10">
          {/* Left: Images */}
          <Col xs={24} md={10}>
            <div className="space-y-4">
              <div className="aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                <img src={activeImage} className="w-full h-full object-cover" alt={product.name} />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${activeImage === img.image_url ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    onClick={() => setActiveImage(img.image_url)}
                  >
                    <img src={img.image_url} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </Col>

          {/* Right: Info */}
          <Col xs={24} md={14}>
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Tag color="orange" className="font-bold border-none">Yêu thích</Tag>
                  <Text type="secondary" className="text-xs">SKU: PROD-88291</Text>
                </div>
                <Title level={2} className="!mt-0 !mb-4 leading-tight">{product.name}</Title>
                <div className="flex items-center gap-6 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Rate disabled defaultValue={4.8} className="text-sm" />
                    <Text className="text-primary font-bold underline">4.8</Text>
                  </div>
                  <Divider type="vertical" className="bg-slate-200 h-4" />
                  <Text><span className="font-bold border-b border-slate-800">1.2k</span> Đánh giá</Text>
                  <Divider type="vertical" className="bg-slate-200 h-4" />
                  <Text><span className="font-bold border-b border-slate-800">3.5k</span> Đã bán</Text>
                </div>
              </div>

              <div className="bg-orange-50/50 p-6 rounded-xl">
                <div className="flex items-center gap-4">
                  <Title level={2} className="!m-0 text-primary">
                    {formatPrice(selectedVariant?.price || product.base_price)}
                  </Title>
                  <Text delete type="secondary" className="text-lg">
                    {formatPrice((selectedVariant?.price || product.base_price) * 1.2)}
                  </Text>
                  <Tag color="red" className="font-bold border-none">-20%</Tag>
                </div>
              </div>

              {/* Variations */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Text className="w-24 text-slate-500">Màu sắc</Text>
                  <Space wrap>
                    {['Đen', 'Trắng', 'Xanh', 'Vàng'].map(color => (
                      <Button
                        key={color}
                        className={`rounded-md px-6 ${selectedVariant?.attribute_value_ids.includes(color) ? 'border-primary text-primary bg-orange-50' : ''}`}
                      >
                        {color}
                      </Button>
                    ))}
                  </Space>
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4">
                <Text className="w-24 text-slate-500">Số lượng</Text>
                <Space>
                  <InputNumber min={1} max={selectedVariant?.stock || 100} value={quantity} onChange={(v) => setQuantity(v || 1)} className="rounded-md" />
                  <Text type="secondary" className="text-xs">{selectedVariant?.stock || 0} sản phẩm có sẵn</Text>
                </Space>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 pt-6">
                <Button
                  size="large"
                  icon={<ShoppingCartOutlined />}
                  className="h-14 px-8 border-primary text-primary font-bold bg-orange-50 hover:bg-orange-100 flex-1 md:flex-none"
                  onClick={handleAddToCart}
                >
                  Thêm vào giỏ hàng
                </Button>
                <Button
                  type="primary"
                  size="large"
                  className="h-14 px-12 font-bold flex-1 md:flex-none"
                  onClick={handleBuyNow}
                >
                  Mua ngay
                </Button>
              </div>

              <Divider className="my-8" />

              {/* Trust Badges */}
              <div className="flex flex-wrap gap-8">
                <div className="flex items-center gap-2">
                  <SafetyOutlined className="text-green-500 text-lg" />
                  <Text className="text-xs font-medium">7 ngày miễn phí trả hàng</Text>
                </div>
                <div className="flex items-center gap-2">
                  <VerifiedOutlined className="text-green-500 text-lg" />
                  <Text className="text-xs font-medium">Hàng chính hãng 100%</Text>
                </div>
                <div className="flex items-center gap-2">
                  <TruckOutlined className="text-green-500 text-lg" />
                  <Text className="text-xs font-medium">Miễn phí vận chuyển</Text>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </div>

      {/* Shop Info Section */}
      <Card className="mt-6 rounded-2xl shadow-sm border-slate-100 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4 border-r border-slate-100 pr-8">
            <Avatar size={80} icon={<ShopOutlined />} className="bg-primary shadow-lg shadow-orange-200" />
            <div>
              <Title level={4} className="!m-0">OpenMarket Flagship Store</Title>
              <div className="flex items-center gap-2 mt-1">
                <Tag color="blue" className="rounded-full px-2 text-[10px]">Official</Tag>
                <Text type="secondary" className="text-xs">Online 5 phút trước</Text>
              </div>
              <div className="flex gap-2 mt-3">
                <Button icon={<ShopOutlined />} size="small" className="rounded-md">Xem Shop</Button>
                <Button icon={<ShareAltOutlined />} size="small" className="rounded-md">Chia sẻ</Button>
              </div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-8 text-center md:text-left px-4">
            <div>
              <Text type="secondary" className="text-xs">Đánh giá:</Text>
              <Title level={5} className="!m-0 text-primary">4.9 / 5.0</Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Sản phẩm:</Text>
              <Title level={5} className="!m-0 text-primary">256</Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Tỉ lệ phản hồi:</Text>
              <Title level={5} className="!m-0 text-primary">99%</Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Tham gia:</Text>
              <Title level={5} className="!m-0 text-primary">2 năm trước</Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Người theo dõi:</Text>
              <Title level={5} className="!m-0 text-primary">15.2k</Title>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs Section */}
      <div className="mt-6 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <Tabs
          className="product-tabs"
          defaultActiveKey="description"
          items={[
            {
              key: 'description',
              label: <span className="px-6 font-bold text-base">CHI TIẾT SẢN PHẨM</span>,
              children: (
                <div className="p-8">
                  <div className="max-w-3xl space-y-6">
                    <div>
                      <Title level={5} className="bg-slate-50 p-2 pl-4 rounded-md border-l-4 border-primary">Mô tả sản phẩm</Title>
                      <Paragraph className="mt-4 leading-relaxed text-slate-600">
                        {product.description}
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                        Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                      </Paragraph>
                    </div>
                    <div>
                      <Title level={5} className="bg-slate-50 p-2 pl-4 rounded-md border-l-4 border-primary">Thông số kỹ thuật</Title>
                      <table className="w-full mt-4 border-collapse">
                        <tbody>
                          {[
                            ['Thương hiệu', 'OpenMarket'],
                            ['Xuất xứ', 'Việt Nam'],
                            ['Chất liệu', 'Kim loại, Kính'],
                            ['Kích thước', '160 x 75 x 8 mm'],
                            ['Trọng lượng', '180g'],
                          ].map(([label, value]) => (
                            <tr key={label} className="border-b border-slate-50">
                              <td className="py-3 text-slate-500 w-1/3">{label}</td>
                              <td className="py-3 font-medium">{value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )
            },
            {
              key: 'reviews',
              label: <span className="px-6 font-bold text-base">ĐÁNH GIÁ (1.2k)</span>,
              children: <div className="p-8"><Empty description="Chưa có đánh giá nào cho sản phẩm này" /></div>
            }
          ]}
        />
      </div>

      {/* Related Products */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6 px-2">
          <Title level={4} className="!m-0 uppercase tracking-wide">Sản phẩm tương tự</Title>
          <Button type="link" className="text-primary font-bold">Xem tất cả</Button>
        </div>
        <Row gutter={[16, 16]}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Col key={i} xs={12} sm={8} md={6} lg={4}>
              <ProductCard
                product={{
                  id: `rel-${i}`,
                  name: `Sản phẩm liên quan ${i + 1}`,
                  base_price: 1200000,
                  images: [{ image_url: `https://picsum.photos/400/400?random=${i + 10}`, is_main: true }],
                } as any}
              />
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
};

export default ProductDetailPage;
