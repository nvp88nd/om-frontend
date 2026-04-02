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
  const [categories, setCategories] = useState<
    Array<{ id: string; name: string; count?: string; img?: string }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchRecommends = async () => {
    setIsLoading(true);
    try {
      const [productsResp, categoryResp] = await Promise.all([
        productApi.getProducts({ limit: 12 }),
        productApi.getCategories(),
      ]);

      setRecommendProducts(productsResp.items ?? []);
      setCategories(
        (categoryResp ?? []).slice(0, 6).map((cat, idx) => ({
          id: cat.id,
          name: cat.name,
          count: 'Nhi?u',
          img: `https://picsum.photos/200/200?random=${idx + 10}`,
        })),
      );
    } catch (error) {
      console.error('Failed to fetch recommendations');
      setRecommendProducts([]);
      setCategories([]);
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
            Kh�m ph� th? gi?i<br />
            <span className="text-primary italic">Mua s?m ti?n l?i</span>
          </h1>
          <p className="text-slate-100 text-lg md:text-xl mb-10 leading-relaxed drop-shadow-md">
            H�ng ng�n uu d�i h?p ??n dang ch? d�n b?n t?i OpenMarket. Giao h�ng si�u t?c trong 2h!
          </p>
          <Space size="middle">
            <Button type="primary" size="large" className="h-14 px-10 font-bold text-lg shadow-lg hover:scale-105 transition-transform border-none">
              Mua s?m ngay
            </Button>
            <Button size="large" className="h-14 px-10 font-bold text-lg bg-white/10 text-white border-white/30 hover:bg-white/20 backdrop-blur-md">
              T�m hi?u th�m
            </Button>
          </Space>
        </div>
      </section>

      {/* Featured Categories */}
      <div>
        <div className="flex items-center justify-between mb-6 px-2">
          <Title level={3} className="!m-0 !text-2xl font-bold flex items-center gap-2">
            Danh m?c n?i b?t
          </Title>
          <Link to={`/categories`}>
            <Button type="link" className="text-primary font-bold flex items-center gap-1 p-0">
              T?t c? danh m?c <ArrowRightOutlined className="text-xs" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {categories.map((cat) => (
            <Link key={cat.id} to={`/categories/${cat.id}`}>
              <Card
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
                <Text type="secondary" className="text-xs">{cat.count} s?n ph?m</Text>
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
              Xem t?t c? <ArrowRightOutlined />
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
            <Title level={3} className="!m-0 !text-2xl font-bold">G?i � cho b?n</Title>
            <Text type="secondary">Nh?ng s?n ph?m b?n c� th? th�ch</Text>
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
            Xem th�m s?n ph?m
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
