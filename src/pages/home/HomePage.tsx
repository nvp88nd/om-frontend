import ProductCard from '@/components/common/ProductCard';
import type { Product } from '@/interfaces';
import { productApi } from '@/services';
import { ArrowRightOutlined, FireOutlined, ThunderboltFilled } from '@ant-design/icons';
import { Button, Card, Col, Row, Space, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const { Title, Text } = Typography;

const HomePage = () => {
  const [recommendProducts, setRecommendProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mock data for categories
  const categories = [
    { id: '1', name: 'Thời trang', count: '10k+', img: 'https://picsum.photos/200/200?random=10' },
    { id: '2', name: 'Điện tử', count: '5k+', img: 'https://picsum.photos/200/200?random=11' },
    { id: '3', name: 'Nhà cửa', count: '8k+', img: 'https://picsum.photos/200/200?random=12' },
    { id: '4', name: 'Làm đẹp', count: '12k+', img: 'https://picsum.photos/200/200?random=13' },
    { id: '5', name: 'Sách', count: '3k+', img: 'https://picsum.photos/200/200?random=14' },
    { id: '6', name: 'Thể thao', count: '4k+', img: 'https://picsum.photos/200/200?random=15' },
  ];

  const fetchRecommends = async () => {
    setIsLoading(true);
    try {
      const data = await productApi.getProducts({ limit: 12 });
      if (data && data.length > 0) {
        setRecommendProducts(data);
      } else {
        // Mock products for demo
        const mock: any[] = Array.from({ length: 12 }).map((_, i) => ({
          id: `p-${i}`,
          name: `Sản phẩm nổi bật ${i + 1} - OpenMarket chất lượng cao`,
          base_price: 250000 + i * 100000,
          images: [{ image_url: `https://picsum.photos/400/400?random=${i}`, is_main: true }],
        }));
        setRecommendProducts(mock);
      }
    } catch (error) {
      console.error('Failed to fetch recommendations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommends();
  }, []);

  return (
    <div className="flex flex-col gap-8">
      {/* Hero Section */}
      <section
        className="relative min-h-[460px] flex flex-col justify-center px-6 md:px-16 rounded-3xl overflow-hidden bg-cover bg-center shadow-xl border border-white/20"
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.5)), url("https://lh3.googleusercontent.com/aida-public/AB6AXuDnouuCpJdHXZGHFg3uNrNQ54Wb3_EkGdOgbDO4Am_DDWClLJBlGeWFX6rkTe3zrqwWC1rTJ_Aqr73You0npd9c-HVgm20vfod7PCqKqt1tvYZAl-notAGF0bunLjIuHiNlWjdtMRaV6CN2n-3AUZ5l3IkNniIUv_OmUdrK-CDH1cBg5lUvW18TImq3cQL5xrvvIzoyDEEh69JyWhp-gGMApfEH80iponfs1jn7ZbPG7rHcK6c8_L0LO6uuYp-bdlf53azey6NScxI")'
        }}
      >
        <div className="max-w-[650px] z-10 backdrop-blur-sm bg-white/5 p-8 rounded-2xl border border-white/10">
          <h1 className="text-white text-5xl md:text-6xl font-black mb-6 leading-tight tracking-tight drop-shadow-lg">
            Khám phá thế giới<br />
            <span className="text-primary italic">Mua sắm tiện lợi</span>
          </h1>
          <p className="text-slate-100 text-lg md:text-xl mb-10 leading-relaxed drop-shadow-md">
            Hàng ngàn ưu đãi hấp dẫn đang chờ đón bạn tại OpenMarket. Giao hàng siêu tốc trong 2h!
          </p>
          <Space size="middle">
            <Button type="primary" size="large" className="h-14 px-10 font-bold text-lg shadow-lg hover:scale-105 transition-transform border-none">
              Mua sắm ngay
            </Button>
            <Button size="large" className="h-14 px-10 font-bold text-lg bg-white/10 text-white border-white/30 hover:bg-white/20 backdrop-blur-md">
              Tìm hiểu thêm
            </Button>
          </Space>
        </div>
      </section>

      {/* Featured Categories */}
      <div>
        <div className="flex items-center justify-between mb-6 px-2">
          <Title level={3} className="!m-0 !text-2xl font-bold flex items-center gap-2">
            Danh mục nổi bật
          </Title>
          <Link to={`/categories`}>
            <Button type="link" className="text-primary font-bold flex items-center gap-1 p-0">
              Tất cả danh mục <ArrowRightOutlined className="text-xs" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {categories.map((cat, index) => (
            <Link to={`/categories/${index}`}>
              <Card
                key={cat.id}
                className="rounded-2xl border-slate-100 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-900/5 transition-all cursor-pointer group text-center"
                bodyStyle={{ padding: '20px' }}
              >
                <div className="w-full aspect-square rounded-full bg-slate-50 overflow-hidden mb-4 relative p-2 group-hover:scale-105 transition-transform">
                  <img
                    src={cat.img}
                    className="w-full h-full object-cover rounded-full shadow-inner"
                    alt={cat.name}
                  />
                </div>
                <Text className="font-bold text-lg block group-hover:text-primary transition-colors">{cat.name}</Text>
                <Text type="secondary" className="text-xs">{cat.count} sản phẩm</Text>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Flash Sale Section */}
      <Card className="rounded-3xl shadow-sm border-none bg-gradient-to-br from-orange-500 to-red-600 p-1 overflow-hidden">
        <div className="bg-white/95 rounded-[22px] p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-6 flex-wrap">
              <h2 className="text-red-600 text-3xl font-black italic flex items-center gap-2 m-0 uppercase tracking-tighter">
                <ThunderboltFilled className="animate-bounce" /> Flash Sale
              </h2>
              <div className="flex gap-2 items-center">
                <span className="bg-slate-900 text-white w-10 h-10 flex items-center justify-center rounded-lg font-bold text-lg">02</span>
                <span className="font-black text-xl">:</span>
                <span className="bg-slate-900 text-white w-10 h-10 flex items-center justify-center rounded-lg font-bold text-lg">15</span>
                <span className="font-black text-xl">:</span>
                <span className="bg-slate-900 text-white w-10 h-10 flex items-center justify-center rounded-lg font-bold text-lg">45</span>
              </div>
            </div>
            <Button type="link" className="text-red-600 font-bold text-lg flex items-center gap-1">
              Xem tất cả <ArrowRightOutlined />
            </Button>
          </div>

          <Row gutter={[16, 16]}>
            {recommendProducts.slice(0, 6).map((product) => (
              <Col key={product.id} xs={12} sm={8} md={6} lg={4}>
                <div className="relative">
                  <ProductCard product={product} loading={isLoading} />
                  <div className="absolute top-0 right-0 bg-red-500 text-white px-2 py-1 rounded-bl-xl font-bold text-xs shadow-md">
                    -45%
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </Card>

      {/* Recommended For You */}
      <div>
        <div className="flex items-center justify-between mb-8 px-2 border-l-4 border-primary pl-4">
          <div>
            <Title level={3} className="!m-0 !text-2xl font-bold">Gợi ý cho bạn</Title>
            <Text type="secondary">Những sản phẩm bạn có thể thích</Text>
          </div>
          <FireOutlined className="text-3xl text-orange-500 hidden sm:block" />
        </div>

        <Row gutter={[20, 24]}>
          {recommendProducts.map((product) => (
            <Col key={product.id} xs={12} sm={8} md={6} lg={4}>
              <ProductCard product={product} loading={isLoading} />
            </Col>
          ))}
        </Row>

        <div className="mt-12 text-center">
          <Button size="large" className="h-14 px-16 rounded-full border-primary text-primary font-bold hover:bg-orange-50">
            Xem thêm sản phẩm
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
