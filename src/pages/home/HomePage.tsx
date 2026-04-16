import ProductCard from '@/components/common/ProductCard';
import { useAuth } from '@/contexts/AuthContext';
import type { Category, Product } from '@/interfaces/product.interface';
import type { Banner } from '@/interfaces/content-system.interface';
import type { Promotion } from '@/interfaces/promotion.interface';
import { contentSystemApi, productApi, promotionApi } from '@/services';
import { getBannerDisplayLimit } from '@/utils/siteSettings';
import {
  ArrowRightOutlined,
  FireOutlined,
  MailOutlined,
  PercentageOutlined,
  ReloadOutlined,
  ThunderboltFilled,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Carousel,
  Progress,
  Row,
  Skeleton,
  Space,
  Tag,
  Typography,
  message,
} from 'antd';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

type RecommendTab = 'for-you' | 'latest' | 'price-asc' | 'price-desc';

interface FeaturedCategory {
  id: string;
  name: string;
  slug?: string;
  count: number;
  img: string;
}

interface FlashClock {
  endsAt: Date;
  totalMs: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const HOME_PAGE_SIZE = 12;
const FEATURED_CATEGORY_LIMIT = 6;
const FLASH_PRODUCT_LIMIT = 6;
const VOUCHER_LIMIT = 6;
const NEWSLETTER_STORAGE_KEY = 'openmarket_newsletter_emails';
const HERO_BANNER_FALLBACK = 'https://picsum.photos/seed/openmarket-hero/1400/720';

const hashToNumber = (value: string) => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 1000000;
  }
  return hash;
};

const formatCompactNumber = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) return '0';
  if (value >= 1000000) return `${(value / 1000000).toFixed(1).replace('.0', '')}m+`;
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace('.0', '')}k+`;
  return `${value}`;
};

const formatPrice = (value: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

const getNextFlashSaleEnd = () => {
  const now = new Date();
  const target = new Date(now);
  target.setMinutes(0, 0, 0);
  const hoursToAdd = 3 - (target.getHours() % 3);
  target.setHours(target.getHours() + hoursToAdd);

  if (target.getTime() <= now.getTime()) {
    target.setHours(target.getHours() + 3);
  }
  return target;
};

const getFlashClock = (endsAt: Date): FlashClock => {
  const totalMs = Math.max(endsAt.getTime() - Date.now(), 0);
  const totalSeconds = Math.floor(totalMs / 1000);

  return {
    endsAt,
    totalMs,
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
};

const toDateValue = (product: Product) => {
  const raw = product.createdAt ?? product.created_at;
  if (!raw) return 0;
  const timestamp = new Date(raw).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
};

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const categoriesRef = useRef<HTMLDivElement | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredCategories, setFeaturedCategories] = useState<FeaturedCategory[]>([]);
  const [topBanners, setTopBanners] = useState<Banner[]>([]);
  const [centerBanners, setCenterBanners] = useState<Banner[]>([]);
  const [bottomBanners, setBottomBanners] = useState<Banner[]>([]);
  const [activePromotions, setActivePromotions] = useState<Promotion[]>([]);
  const [initialLoading, setInitialLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [activeRecommendTab, setActiveRecommendTab] = useState<RecommendTab>('for-you');
  const [flashClock, setFlashClock] = useState<FlashClock>(() => {
    const endsAt = getNextFlashSaleEnd();
    return getFlashClock(endsAt);
  });
  const bannerLimit = getBannerDisplayLimit();

  const hasMoreProducts = currentPage < totalPages;

  const enrichFeaturedCategories = useCallback(async (categories: Category[]) => {
    const topCategories = categories.slice(0, FEATURED_CATEGORY_LIMIT);

    const categoryCountResults = await Promise.allSettled(
      topCategories.map((category) =>
        productApi.getProducts({
          page: 1,
          limit: 1,
          category_id: category.id,
        }),
      ),
    );

    return topCategories.map((category, index) => {
      const result = categoryCountResults[index];
      const count = result.status === 'fulfilled' ? result.value.total ?? 0 : 0;

      return {
        id: category.id,
        name: category.name,
        slug: category.slug,
        count,
        img: `https://picsum.photos/seed/openmarket-category-${index + 1}/320/320`,
      };
    });
  }, []);

  const fetchInitialData = useCallback(
    async (options?: { silent?: boolean }) => {
      if (options?.silent) {
        setIsRefreshing(true);
      } else {
        setInitialLoading(true);
      }

      setErrorMessage(null);

      try {
        const [productsResp, categoriesResp, topBannerList, centerBannerList, bottomBannerList] = await Promise.all([
          productApi.getProducts({ page: 1, limit: HOME_PAGE_SIZE }),
          productApi.getCategories(),
          contentSystemApi.getActiveBanners('HOME_TOP'),
          contentSystemApi.getActiveBanners('HOME_CENTER'),
          contentSystemApi.getActiveBanners('HOME_BOTTOM'),
        ]);

        const promotionsResp = await promotionApi.getActivePromotions({ limit: VOUCHER_LIMIT });

        const normalizedProducts = productsResp.items ?? [];
        const calculatedTotalPages =
          Math.ceil((productsResp.total ?? 0) / (productsResp.limit || HOME_PAGE_SIZE)) || 1;
        const normalizedTotalPages = Math.max(productsResp.total_pages ?? calculatedTotalPages, 1);

        setProducts(normalizedProducts);
        setCurrentPage(productsResp.page ?? 1);
        setTotalPages(normalizedTotalPages);

        const categories = await enrichFeaturedCategories(categoriesResp ?? []);
        setFeaturedCategories(categories);

        setTopBanners((topBannerList ?? []).slice(0, bannerLimit));
        setCenterBanners((centerBannerList ?? []).slice(0, bannerLimit));
        setBottomBanners((bottomBannerList ?? []).slice(0, bannerLimit));
        setActivePromotions((promotionsResp ?? []).slice(0, VOUCHER_LIMIT));
      } catch (error) {
        console.error('Failed to fetch home data:', error);
        setProducts([]);
        setFeaturedCategories([]);
        setTopBanners([]);
        setCenterBanners([]);
        setBottomBanners([]);
        setActivePromotions([]);
        setCurrentPage(1);
        setTotalPages(1);
        setErrorMessage('Không thể tải dữ liệu trang chủ. Vui lòng thử lại.');
      } finally {
        if (options?.silent) {
          setIsRefreshing(false);
        } else {
          setInitialLoading(false);
        }
      }
    },
    [bannerLimit, enrichFeaturedCategories],
  );

  const handleLoadMore = useCallback(async () => {
    if (loadingMore || initialLoading || !hasMoreProducts) return;

    setLoadingMore(true);
    const nextPage = currentPage + 1;

    try {
      const productsResp = await productApi.getProducts({
        page: nextPage,
        limit: HOME_PAGE_SIZE,
      });

      const nextItems = productsResp.items ?? [];
      setProducts((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const uniqueItems = nextItems.filter((item) => !existingIds.has(item.id));
        return [...prev, ...uniqueItems];
      });

      const calculatedTotalPages =
        Math.ceil((productsResp.total ?? 0) / (productsResp.limit || HOME_PAGE_SIZE)) || 1;
      const normalizedTotalPages = Math.max(productsResp.total_pages ?? calculatedTotalPages, 1);

      setCurrentPage(productsResp.page ?? nextPage);
      setTotalPages(normalizedTotalPages);
    } catch (error) {
      console.error('Failed to load more products:', error);
      message.error('Không thể tải thêm sản phẩm. Vui lòng thử lại.');
    } finally {
      setLoadingMore(false);
    }
  }, [currentPage, hasMoreProducts, initialLoading, loadingMore]);

  const handleSubscribeNewsletter = useCallback(async () => {
    const normalizedEmail = newsletterEmail.trim().toLowerCase();
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

    if (!isEmailValid) {
      message.warning('Vui lòng nhập email hợp lệ.');
      return;
    }

    setIsSubscribing(true);
    try {
      const savedRaw = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
      const savedEmails = savedRaw ? (JSON.parse(savedRaw) as string[]) : [];
      const normalizedSavedEmails = Array.isArray(savedEmails) ? savedEmails : [];

      if (normalizedSavedEmails.includes(normalizedEmail)) {
        message.info('Email này đã đăng ký nhận bản tin trước đó.');
        return;
      }

      const nextEmails = [...normalizedSavedEmails, normalizedEmail];
      localStorage.setItem(NEWSLETTER_STORAGE_KEY, JSON.stringify(nextEmails));
      setNewsletterEmail('');
      message.success('Đăng ký nhận ưu đãi thành công!');
    } catch (error) {
      console.error('Failed to subscribe newsletter:', error);
      message.error('Không thể đăng ký lúc này. Vui lòng thử lại.');
    } finally {
      setIsSubscribing(false);
    }
  }, [newsletterEmail]);

  useEffect(() => {
    void fetchInitialData();
  }, [fetchInitialData]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFlashClock((prev) => {
        const nextClock = getFlashClock(prev.endsAt);
        if (nextClock.totalMs > 0) return nextClock;

        const nextEnd = getNextFlashSaleEnd();
        return getFlashClock(nextEnd);
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const flashProducts = useMemo(() => products.slice(0, FLASH_PRODUCT_LIMIT), [products]);
  const heroBanner = topBanners[0];
  const showcaseBanners = useMemo(
    () => [...topBanners.slice(1), ...centerBanners].slice(0, bannerLimit),
    [bannerLimit, centerBanners, topBanners],
  );
  const adBanners = useMemo(() => bottomBanners.slice(0, bannerLimit), [bannerLimit, bottomBanners]);
  const voucherCards = useMemo(
    () => activePromotions.slice(0, VOUCHER_LIMIT),
    [activePromotions],
  );

  const handleCollectVoucher = useCallback(async (promotionId: string) => {
    if (!isAuthenticated) {
      message.info('Vui lòng đăng nhập để lưu voucher vào kho của bạn.');
      navigate('/login');
      return;
    }

    try {
      await promotionApi.collect(promotionId);
      message.success('Đã lưu voucher vào kho của bạn');
    } catch (error: any) {
      message.error(error.message || 'Không thể lưu voucher lúc này');
    }
  }, [isAuthenticated, navigate]);

  const recommendProducts = useMemo(() => {
    const cloned = [...products];

    switch (activeRecommendTab) {
      case 'latest':
        return cloned.sort((a, b) => toDateValue(b) - toDateValue(a));
      case 'price-asc':
        return cloned.sort((a, b) => a.base_price - b.base_price);
      case 'price-desc':
        return cloned.sort((a, b) => b.base_price - a.base_price);
      default:
        return cloned;
    }
  }, [activeRecommendTab, products]);

  return (
    <div className="flex flex-col gap-8 pb-8">
      {errorMessage && (
        <Alert
          type="error"
          showIcon
          message={errorMessage}
          action={
            <Button
              size="small"
              icon={<ReloadOutlined />}
              onClick={() => {
                void fetchInitialData();
              }}
            >
              Thử lại
            </Button>
          }
        />
      )}

      <section
        className="relative min-h-[460px] flex flex-col justify-center px-6 md:px-16 rounded-3xl overflow-hidden bg-cover bg-center shadow-xl border border-white/20"
        style={{
          backgroundImage:
            `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.55)), url("${heroBanner?.image_url || HERO_BANNER_FALLBACK}")`,
        }}
      >
        <div className="max-w-[680px] z-10 backdrop-blur-sm bg-white/5 p-8 rounded-2xl border border-white/10">
          <h1 className="text-white text-4xl sm:text-5xl md:text-6xl font-black mb-5 leading-tight tracking-tight drop-shadow-lg">
            Mua sắm thông minh với
            <br />
            <span className="text-primary italic">OpenMarket</span>
          </h1>
          <p className="text-slate-100 text-lg md:text-xl mb-9 leading-relaxed drop-shadow-md">
            Hàng ngàn ưu đãi hấp dẫn mỗi ngày, giao hàng nhanh từ các nhà bán uy tín trên toàn hệ
            thống.
          </p>
          <Space size="middle" wrap>
            <Button
              type="primary"
              size="large"
              className="h-12 px-10 font-bold text-base shadow-lg border-none"
              onClick={() => navigate('/products')}
            >
              Mua sắm ngay
            </Button>
            <Button
              size="large"
              className="h-12 px-10 font-bold text-base bg-white/10 text-white border-white/30 hover:!bg-white/20"
              onClick={() => categoriesRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              Xem danh mục
            </Button>
          </Space>
        </div>
      </section>

      {showcaseBanners.length > 0 && (
        <Card className="rounded-3xl shadow-sm border-none overflow-hidden">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div>
              <Title level={3} className="!m-0 !text-2xl font-bold">
                Banner & Quảng cáo nổi bật
              </Title>
              <Text type="secondary">Nội dung hiển thị được đồng bộ từ phần quản trị banner</Text>
            </div>
            <Tag color="orange">Hiển thị {showcaseBanners.length} banner</Tag>
          </div>

          <Carousel autoplay dots>
            {showcaseBanners.map((banner) => (
              <div key={banner.id}>
                <div className="rounded-2xl overflow-hidden min-h-[240px] md:min-h-[320px] relative bg-slate-900">
                  <img
                    src={banner.image_url}
                    alt={banner.position}
                    className="absolute inset-0 w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
                  <div className="relative z-10 h-full min-h-[240px] md:min-h-[320px] flex items-end p-6 md:p-8">
                    <div className="max-w-[520px] text-white space-y-3">
                      <Tag color="orange" className="border-none">{banner.position}</Tag>
                      <Title level={2} className="!m-0 !text-white !mb-0">
                        Quảng cáo từ hệ thống quản trị
                      </Title>
                      <Text className="text-white/85 block">
                        Banner này được tạo ở trang quản trị và tự động xuất hiện trên trang chủ khi đang active.
                      </Text>
                      {banner.link ? (
                        <Button
                          type="primary"
                          className="mt-2 font-bold"
                          onClick={() => window.open(banner.link, '_blank', 'noopener,noreferrer')}
                        >
                          Xem ngay
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </Carousel>
        </Card>
      )}

      <div ref={categoriesRef}>
        <div className="flex items-center justify-between mb-6 px-2">
          <Title level={3} className="!m-0 !text-2xl font-bold">
            Danh mục nổi bật
          </Title>
          <Space size="middle">
            <Button
              size="small"
              type="default"
              loading={isRefreshing}
              icon={<ReloadOutlined />}
              onClick={() => {
                void fetchInitialData({ silent: true });
              }}
            >
              Làm mới
            </Button>
            <Link to="/categories">
              <Button type="link" className="text-primary font-bold flex items-center gap-1 p-0">
                Tất cả danh mục <ArrowRightOutlined className="text-xs" />
              </Button>
            </Link>
          </Space>
        </div>

        {initialLoading ? (
          <Row gutter={[16, 16]}>
            {Array.from({ length: FEATURED_CATEGORY_LIMIT }).map((_, index) => (
              <Col key={index} xs={12} sm={8} md={6} lg={4} xl={4}>
                <Card className="rounded-2xl">
                  <Skeleton.Image style={{ width: '100%', height: 150 }} active />
                  <Skeleton active paragraph={{ rows: 1 }} title={false} className="mt-3" />
                </Card>
              </Col>
            ))}
          </Row>
        ) : featuredCategories.length === 0 ? (
          <Card className="rounded-2xl">
            <Empty description="Chưa có danh mục để hiển thị" />
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {featuredCategories.map((category) => (
              <Link key={category.id} to={`/categories/${category.id}`}>
                <Card
                  hoverable
                  className="rounded-2xl border-slate-100 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-900/5 transition-all cursor-pointer group text-center"
                  styles={{ body: { padding: 16 } }}
                >
                  <div className="w-full aspect-square rounded-full bg-slate-50 overflow-hidden mb-4 relative p-2 group-hover:scale-105 transition-transform">
                    <img
                      src={category.img}
                      className="w-full h-full object-cover rounded-full shadow-inner"
                      alt={category.name}
                    />
                  </div>
                  <Text className="font-bold text-base block group-hover:text-primary transition-colors">
                    {category.name}
                  </Text>
                  <Text type="secondary" className="text-xs">
                    {formatCompactNumber(category.count)} sản phẩm
                  </Text>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Card className="rounded-3xl shadow-sm border-none bg-gradient-to-br from-orange-500 to-red-600 p-1 overflow-hidden">
        <div className="bg-white/95 rounded-[22px] p-6">
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <div className="flex items-center gap-6 flex-wrap">
              <h2 className="text-red-600 text-3xl font-black italic flex items-center gap-2 m-0 uppercase tracking-tighter">
                <ThunderboltFilled className="animate-bounce" /> Flash Sale
              </h2>
              <div className="flex gap-2 items-center">
                {[flashClock.hours, flashClock.minutes, flashClock.seconds].map((value, index) => (
                  <div key={`${index}-${value}`} className="flex items-center gap-2">
                    <span className="bg-slate-900 text-white w-10 h-10 flex items-center justify-center rounded-lg font-bold text-lg">
                      {String(value).padStart(2, '0')}
                    </span>
                    {index < 2 && <span className="font-black text-xl">:</span>}
                  </div>
                ))}
              </div>
            </div>
            <Button
              type="link"
              className="text-red-600 font-bold text-base flex items-center gap-1 p-0"
              onClick={() => navigate('/products')}
            >
              Xem tất cả <ArrowRightOutlined />
            </Button>
          </div>

          {flashProducts.length === 0 && !initialLoading ? (
            <Empty description="Hiện chưa có sản phẩm Flash Sale" />
          ) : (
            <Row gutter={[16, 16]}>
              {flashProducts.map((product) => {
                const seed = hashToNumber(product.id);
                const discount = 10 + (seed % 46);
                const soldPercent = 30 + (seed % 61);
                const soldUnits = 120 + (seed % 4200);
                const salePrice = Math.max(0, Math.round(product.base_price * (1 - discount / 100)));

                return (
                  <Col key={product.id} xs={12} sm={8} md={6} lg={4}>
                    <div className="relative">
                      <ProductCard product={{ ...product, base_price: salePrice }} loading={initialLoading} />
                      <Tag className="absolute top-2 right-2 !m-0 rounded-full bg-red-500 text-white border-none font-bold shadow">
                        -{discount}%
                      </Tag>
                      <div className="mt-2 px-1">
                        <div className="flex justify-between items-center text-[11px] mb-1">
                          <Text delete type="secondary" className="text-[11px]">
                            {formatPrice(product.base_price)}
                          </Text>
                          <Text type="secondary" className="text-[11px]">
                            Đã bán {formatCompactNumber(soldUnits)}
                          </Text>
                        </div>
                        <Progress
                          percent={soldPercent}
                          showInfo={false}
                          strokeColor="#f97316"
                          trailColor="#fee2e2"
                          size={[0, 6]}
                        />
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          )}
        </div>
      </Card>

      <div>
        <div className="flex items-center justify-between mb-6 px-2 border-l-4 border-primary pl-4 flex-wrap gap-3">
          <div>
            <Title level={3} className="!m-0 !text-2xl font-bold">
              Gợi ý cho bạn
            </Title>
            <Text type="secondary">Khám phá sản phẩm phù hợp theo nhu cầu mua sắm hiện tại</Text>
          </div>
          <Space size="small" wrap>
            <Button
              size="small"
              type={activeRecommendTab === 'for-you' ? 'primary' : 'default'}
              onClick={() => setActiveRecommendTab('for-you')}
            >
              Dành cho bạn
            </Button>
            <Button
              size="small"
              type={activeRecommendTab === 'latest' ? 'primary' : 'default'}
              onClick={() => setActiveRecommendTab('latest')}
            >
              Mới nhất
            </Button>
            <Button
              size="small"
              type={activeRecommendTab === 'price-asc' ? 'primary' : 'default'}
              onClick={() => setActiveRecommendTab('price-asc')}
            >
              Giá thấp
            </Button>
            <Button
              size="small"
              type={activeRecommendTab === 'price-desc' ? 'primary' : 'default'}
              onClick={() => setActiveRecommendTab('price-desc')}
            >
              Giá cao
            </Button>
            <FireOutlined className="text-2xl text-orange-500 hidden sm:block ml-2" />
          </Space>
        </div>

        {initialLoading ? (
          <Row gutter={[16, 16]}>
            {Array.from({ length: HOME_PAGE_SIZE }).map((_, index) => (
              <Col key={index} xs={12} sm={8} md={6} lg={4}>
                <Card loading className="h-full rounded-xl" />
              </Col>
            ))}
          </Row>
        ) : recommendProducts.length === 0 ? (
          <Card className="rounded-2xl">
            <Empty description="Không có sản phẩm để gợi ý lúc này" />
          </Card>
        ) : (
          <Row gutter={[20, 24]}>
            {recommendProducts.map((product) => (
              <Col key={product.id} xs={12} sm={8} md={6} lg={4}>
                <ProductCard product={product} />
              </Col>
            ))}
          </Row>
        )}

        <div className="mt-10 text-center">
          <Button
            size="large"
            className="h-12 px-12 rounded-full border-primary text-primary font-bold hover:!bg-orange-50"
            loading={loadingMore}
            disabled={!hasMoreProducts || initialLoading}
            onClick={() => {
              void handleLoadMore();
            }}
          >
            {hasMoreProducts ? 'Xem thêm sản phẩm' : 'Đã hiển thị toàn bộ'}
          </Button>
        </div>
      </div>

      {adBanners.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-6 px-2 border-l-4 border-primary pl-4 flex-wrap gap-3">
            <div>
              <Title level={3} className="!m-0 !text-2xl font-bold">
                Quảng cáo từ đối tác
              </Title>
              <Text type="secondary">Các banner vị trí cuối trang và khối quảng bá bổ sung</Text>
            </div>
            <Tag color="blue">Tối đa {bannerLimit} banner / vị trí</Tag>
          </div>

          <Row gutter={[16, 16]}>
            {adBanners.map((banner) => (
              <Col key={banner.id} xs={24} md={12} lg={8}>
                <Card
                  hoverable
                  className="rounded-2xl border-none overflow-hidden shadow-sm"
                  cover={<img src={banner.image_url} alt={banner.position} className="h-48 w-full object-cover" />}
                  onClick={() => banner.link && window.open(banner.link, '_blank', 'noopener,noreferrer')}
                >
                  <Space direction="vertical" size={4} className="w-full">
                    <Tag color="orange" className="w-fit">{banner.position}</Tag>
                    <Text strong>{banner.link ? 'Khám phá ưu đãi' : 'Banner quảng cáo'}</Text>
                    <Text type="secondary" className="text-xs">
                      {banner.link || 'Không có liên kết đính kèm'}
                    </Text>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      )}

      <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div className="flex items-end justify-between gap-4 flex-wrap mb-6">
          <div>
            <Title level={3} className="!m-0 !text-white !text-2xl font-bold flex items-center gap-2">
              <PercentageOutlined /> Voucher đang chạy
            </Title>
            <Text className="text-slate-300">Các chiến dịch khuyến mãi do admin hoặc shop tạo ra sẽ hiển thị ngay tại đây</Text>
          </div>
          <Button type="primary" className="font-bold" onClick={() => navigate('/user/vouchers')}>
            Kho voucher của tôi
          </Button>
        </div>

        {voucherCards.length === 0 ? (
          <Empty description={<span className="text-slate-300">Hiện chưa có voucher active</span>} />
        ) : (
          <Row gutter={[16, 16]}>
            {voucherCards.map((promotion) => {
              const isPercentage = Number(promotion.discount_type) === 1;
              const isShopPromotion = Number(promotion.type) === 2;
              const discountLabel = isPercentage
                ? `${Number(promotion.discount_value)}%`
                : formatPrice(Number(promotion.discount_value));
              const activeLimit = promotion.usage_limit ?? null;
              const remaining = activeLimit ? Math.max(activeLimit - Number(promotion.used_count || 0), 0) : null;

              return (
                <Col key={promotion.id} xs={24} md={12} lg={8}>
                  <Card className="rounded-2xl border-none h-full shadow-lg bg-white/95 text-slate-900" bodyStyle={{ height: '100%' }}>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div>
                        <Tag color={isShopPromotion ? 'blue' : 'orange'} className="mb-2">
                          {isShopPromotion ? 'Voucher shop' : 'Voucher toàn sàn'}
                        </Tag>
                        <Title level={4} className="!m-0 !text-slate-900">
                          {promotion.name}
                        </Title>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-primary">{discountLabel}</div>
                        <div className="text-xs text-slate-500">Giảm giá</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {promotion.code && <Tag color="geekblue">{promotion.code}</Tag>}
                      <Tag color="green">{promotion.min_order_value ? `Từ ${formatPrice(Number(promotion.min_order_value))}` : 'Không giới hạn đơn tối thiểu'}</Tag>
                    </div>

                    <Space direction="vertical" size={2} className="w-full mb-4">
                      <Text className="text-xs text-slate-500">
                        Hiệu lực: {new Date(promotion.start_at).toLocaleDateString('vi-VN')} - {new Date(promotion.end_at).toLocaleDateString('vi-VN')}
                      </Text>
                      <Text className="text-xs text-slate-500">
                        Lượt dùng: {remaining !== null ? `${remaining} còn lại` : 'Không giới hạn'}
                      </Text>
                    </Space>

                    <Button
                      block
                      type="primary"
                      className="font-bold"
                      onClick={() => void handleCollectVoucher(promotion.id)}
                    >
                      Lưu voucher
                    </Button>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Card>

      <Card className="rounded-3xl overflow-hidden border-none bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg">
        <div className="relative p-6 md:p-8">
          <div className="absolute right-0 top-0 h-full w-1/2 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_top_right,_white,_transparent_65%)]" />
          <Row gutter={[24, 24]} align="middle" className="relative z-10">
            <Col xs={24} md={14}>
              <Title level={3} className="!mb-2 !text-white">
                Đăng ký nhận bản tin ưu đãi
              </Title>
              <Text className="text-orange-50">
                Cập nhật mã giảm giá, Flash Sale và các xu hướng mua sắm mới nhất từ OpenMarket.
              </Text>
            </Col>
            <Col xs={24} md={10}>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  placeholder="Nhập email của bạn"
                  className="flex-1 rounded-lg border-none px-4 h-11 outline-none"
                />
                <Button
                  type="default"
                  className="h-11 px-5 font-bold border-none"
                  icon={<MailOutlined />}
                  loading={isSubscribing}
                  onClick={() => {
                    void handleSubscribeNewsletter();
                  }}
                >
                  Đăng ký
                </Button>
              </div>
            </Col>
          </Row>
        </div>
      </Card>
    </div>
  );
};

export default HomePage;
