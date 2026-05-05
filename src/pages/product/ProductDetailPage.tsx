import ProductCard from '@/components/common/ProductCard';
import type { Product } from '@/interfaces';
import type { Promotion } from '@/interfaces/promotion.interface';
import { PromotionDiscountType } from '@/interfaces/promotion.interface';
import { chatApi, productApi, promotionApi, reviewApi, shopApi } from '@/services';
import {
  CopyOutlined,
  DislikeOutlined,
  ExclamationCircleOutlined,
  GiftOutlined,
  LikeOutlined,
  SafetyOutlined,
  ShareAltOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  TruckOutlined,
  VerifiedOutlined
} from '@ant-design/icons';
import { Avatar, Breadcrumb, Button, Card, Col, Divider, Empty, Input, InputNumber, Rate, Row, Space, Tabs, Tag, Typography, message } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import ComplaintModal from '@/components/user/ComplaintModal';
import type { Review } from '@/interfaces/review.interface';

const { Title, Text, Paragraph } = Typography;

const getFullImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};

type ProductVariantView = {
  id?: string;
  sku?: string;
  price?: number;
  stock?: number;
  attributes?: Array<{
    attributeValue?: {
      value?: string;
    };
  }>;
};

type ReviewVoteStats = {
  helpful: number;
  notHelpful: number;
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReviewsLoading, setIsReviewsLoading] = useState(false);
  const [isRelatedLoading, setIsRelatedLoading] = useState(false);
  const [isPromotionLoading, setIsPromotionLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantView | null>(null);
  const [activeImage, setActiveImage] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewVotes, setReviewVotes] = useState<Record<string, ReviewVoteStats>>({});
  const [myVotes, setMyVotes] = useState<Record<string, number>>({});
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [ownedPromotionIds, setOwnedPromotionIds] = useState<Set<string>>(new Set());
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const [complaintTargetType, setComplaintTargetType] = useState<'product' | 'review'>('product');
  const [complaintTargetId, setComplaintTargetId] = useState<string>('');
  const [shopMetrics, setShopMetrics] = useState<{
    response_rate: number;
    followers_count: number;
    product_quality_score: number;
    created_at?: string;
  } | null>(null);
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);
  const { addToCart } = useCart();

  const loadReviews = useCallback(async (productId: string) => {
    setIsReviewsLoading(true);
    try {
      const reviewData = await reviewApi.getReviewsByProduct(productId);
      const normalizedReviews = reviewData ?? [];
      setReviews(normalizedReviews);

      if (normalizedReviews.length === 0) {
        setReviewVotes({});
        setMyVotes({});
        return;
      }

      const statsEntries = await Promise.all(
        normalizedReviews.map(async (review) => {
          try {
            const stats = await reviewApi.getVoteStats(review.id);
            return [review.id, stats] as const;
          } catch {
            return [review.id, { helpful: 0, notHelpful: 0 }] as const;
          }
        }),
      );

      setReviewVotes(Object.fromEntries(statsEntries));

      if (!isAuthenticated) {
        setMyVotes({});
        return;
      }

      const myVoteEntries = await Promise.all(
        normalizedReviews.map(async (review) => {
          try {
            const vote = await reviewApi.getMyVote(review.id);
            return [review.id, vote.value] as const;
          } catch {
            return [review.id, 0] as const;
          }
        }),
      );

      setMyVotes(Object.fromEntries(myVoteEntries));
    } catch {
      setReviews([]);
      setReviewVotes({});
      setMyVotes({});
    } finally {
      setIsReviewsLoading(false);
    }
  }, [isAuthenticated]);

  const loadSimilarProducts = useCallback(async (productId: string) => {
    setIsRelatedLoading(true);
    try {
      const data = await productApi.getSimilarProducts(productId, 6);
      const normalized = (data ?? []).filter((item) => item.id !== productId).slice(0, 6);
      setSimilarProducts(normalized);
    } catch {
      setSimilarProducts([]);
    } finally {
      setIsRelatedLoading(false);
    }
  }, []);

  const loadPromotions = useCallback(async (productId: string) => {
    setIsPromotionLoading(true);
    try {
      const [promotionList, myVouchers] = await Promise.all([
        promotionApi.getPromotionsForProduct(productId),
        isAuthenticated ? promotionApi.getMyVouchers() : Promise.resolve([]),
      ]);

      setPromotions(promotionList ?? []);
      setOwnedPromotionIds(new Set((myVouchers ?? []).map((item) => item.id)));
    } catch {
      setPromotions([]);
      setOwnedPromotionIds(new Set());
    } finally {
      setIsPromotionLoading(false);
    }
  }, [isAuthenticated]);

  const loadShopMetrics = useCallback(async (shopId: string) => {
    setIsLoadingMetrics(true);
    try {
      const metrics = await shopApi.getShopMetrics(shopId);
      setShopMetrics({
        response_rate: metrics.response_rate,
        followers_count: metrics.followers_count,
        product_quality_score: metrics.product_quality_score,
        created_at: metrics.created_at,
      });
    } catch {
      setShopMetrics(null);
    } finally {
      setIsLoadingMetrics(false);
    }
  }, []);

  const fetchProductDetail = useCallback(async () => {
    if (!id) {
      setProduct(null);
      setReviews([]);
      setSimilarProducts([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await productApi.getProductById(id);
      setProduct(data);

      const images = Array.isArray(data.images) ? data.images : [];
      const mainImg = images.find((img) => img.is_main)?.image_url || images[0]?.image_url;
      setActiveImage(mainImg || '');

      const variants = Array.isArray(data.variants) ? data.variants : [];
      setSelectedVariant(variants[0] ?? null);
      setQuantity(1);

      // Load reviews, similar products, promotions, and shop metrics
      const promises: Promise<any>[] = [loadReviews(id), loadSimilarProducts(id), loadPromotions(id)];

      if (data.shop?.id) {
        promises.push(loadShopMetrics(data.shop.id));
      }

      await Promise.all(promises);
    } catch {
      setProduct(null);
      setReviews([]);
      setSimilarProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, [id, loadPromotions, loadSimilarProducts, loadReviews, loadShopMetrics]);

  useEffect(() => {
    fetchProductDetail();
    window.scrollTo(0, 0);
  }, [fetchProductDetail]);

  const averageRating = useMemo(() => {
    if (!reviews.length) {
      return 0;
    }

    const total = reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
    return total / reviews.length;
  }, [reviews]);

  const totalStock = useMemo(
    () => Number(selectedVariant?.stock ?? 0),
    [selectedVariant],
  );

  useEffect(() => {
    if (quantity > totalStock && totalStock > 0) {
      setQuantity(totalStock);
    }
  }, [quantity, totalStock]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const formatPromotionDiscount = (promotion: Promotion) => {
    const isFixed = Number(promotion.discount_type) === PromotionDiscountType.FIXED_AMOUNT;
    if (isFixed) {
      return `${Number(promotion.discount_value).toLocaleString('vi-VN')}đ`;
    }
    return `${Number(promotion.discount_value)}%`;
  };

  const handleCollectPromotion = async (promotionId: string) => {
    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để lưu voucher');
      goLoginWithReturn();
      return;
    }

    try {
      await promotionApi.collect(promotionId);
      setOwnedPromotionIds((prev) => new Set(prev).add(promotionId));
      message.success('Đã lưu voucher vào kho của bạn');
    } catch (error: any) {
      message.error(error.message || 'Không thể lưu voucher lúc này');
    }
  };

  const handleCopyCode = async (code?: string | null) => {
    if (!code) {
      message.info('Khuyến mãi này không yêu cầu mã voucher');
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      message.success(`Đã sao chép mã ${code}`);
    } catch {
      message.error('Không thể sao chép mã voucher');
    }
  };

  const getVariantLabel = (variant: ProductVariantView, index: number) => {
    const labels = (variant.attributes ?? [])
      .map((attribute) => attribute.attributeValue?.value)
      .filter(Boolean) as string[];

    if (labels.length) {
      return labels.join(' / ');
    }

    if (variant.sku) {
      return variant.sku;
    }

    return `Biến thể ${index + 1}`;
  };

  const goLoginWithReturn = () => {
    navigate('/login', { state: { from: location.pathname } });
  };

  const handleVoteReview = async (reviewId: string, value: number) => {
    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để vote đánh giá');
      goLoginWithReturn();
      return;
    }

    const currentVote = myVotes[reviewId] ?? 0;
    const nextVote = currentVote === value ? 0 : value;

    try {
      await reviewApi.voteReview(reviewId, nextVote);
      const stats = await reviewApi.getVoteStats(reviewId);

      setMyVotes((prev) => ({ ...prev, [reviewId]: nextVote }));
      setReviewVotes((prev) => ({ ...prev, [reviewId]: stats }));
    } catch (error: any) {
      message.error(error.message || 'Không thể vote đánh giá');
    }
  };

  const openComplaintModal = (targetType: 'product' | 'review', targetId: string) => {
    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để gửi báo cáo');
      goLoginWithReturn();
      return;
    }

    setComplaintTargetType(targetType);
    setComplaintTargetId(targetId);
    setIsComplaintOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!id) {
      return;
    }

    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để đánh giá sản phẩm');
      goLoginWithReturn();
      return;
    }

    if (reviewRating < 1 || reviewRating > 5) {
      message.warning('Vui lòng chọn số sao hợp lệ');
      return;
    }

    setIsSubmittingReview(true);
    try {
      await reviewApi.createReview({
        product_id: id,
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      });

      message.success('Gửi đánh giá thành công');
      setReviewComment('');
      setReviewRating(5);
      await loadReviews(id);
    } catch (error: any) {
      message.error(error.message || 'Không thể gửi đánh giá');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleShareProduct = async () => {
    const url = window.location.href;
    const title = product?.name || 'Sản phẩm OpenMarket';

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      message.success('Đã sao chép liên kết sản phẩm');
    } catch {
      message.error('Không thể chia sẻ sản phẩm lúc này');
    }
  };

  const handleViewShop = () => {
    if (!product?.shop?.id) {
      message.info('Chưa có thông tin shop');
      return;
    }

    navigate(`/shops/${product.shop.id}`);
  };

  const handleChatWithSeller = async () => {
    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để chat với người bán');
      goLoginWithReturn();
      return;
    }

    if (!product?.shop?.id) {
      message.info('Chưa có thông tin shop');
      return;
    }

    try {
      const room = await chatApi.createRoom({ shop_id: product.shop.id });
      navigate('/user/chat', { state: { roomId: room.id } });
    } catch (error: any) {
      message.error(error.message || 'Không thể mở cuộc trò chuyện lúc này');
    }
  };

  const handleViewAllSimilar = () => {
    if (product?.category?.id) {
      navigate(`/categories/${product.category.id}`);
      return;
    }

    navigate('/products');
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để thêm vào giỏ hàng');
      goLoginWithReturn();
      return;
    }

    if (!selectedVariant?.id) {
      message.warning('Vui lòng chọn biến thể sản phẩm');
      return;
    }

    try {
      await addToCart({
        variant_id: selectedVariant.id,
        quantity,
      });
      message.success('Đã thêm sản phẩm vào giỏ hàng!');
    } catch (error: any) {
      message.error(error.message || 'Không thể thêm vào giỏ hàng');
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để mua ngay');
      goLoginWithReturn();
      return;
    }

    if (!selectedVariant?.id) {
      message.warning('Vui lòng chọn biến thể sản phẩm');
      return;
    }

    if (!product) {
      message.error('Không thể tải thông tin sản phẩm');
      return;
    }

    try {
      navigate('/checkout', {
        state: {
          selectedItems: [
            {
              variant_id: selectedVariant.id,
              product_id: product.id,
              quantity,
              product_name: product.name,
              product_image: activeImage || product.images?.[0]?.image_url,
              variant_name: getVariantLabel(selectedVariant, 0),
              price: Number(selectedVariant.price ?? product.base_price),
              shop_id: product.shop?.id,
              shop_name: product.shop?.name,
            },
          ],
        },
      });
    } catch (error: any) {
      message.error(error.message || 'Không thể mua ngay lúc này');
    }
  };

  const canBuy = !!selectedVariant?.id && totalStock > 0;

  if (isLoading) return <div className="py-20 text-center">Đang tải thông tin sản phẩm...</div>;
  if (!product) return <div className="py-20 text-center">Không tìm thấy sản phẩm.</div>;

  return (
    <div className="container mx-auto pb-20">
      <div className="py-4">
        <Breadcrumb items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: <Link to="/products">Sản phẩm</Link> },
          { title: product.name },
        ]} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <Row gutter={[40, 40]} className="p-6 md:p-10">
          {/* Left: Images */}
          <Col xs={24} md={10}>
            <div className="space-y-4">
              <div className="aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                <img src={getFullImageUrl(activeImage)} className="w-full h-full object-cover" alt={product.name} />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${activeImage === img.image_url ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    onClick={() => setActiveImage(img.image_url)}
                  >
                    <img src={getFullImageUrl(img.image_url)} className="w-full h-full object-cover" />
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
                  {/* <Tag color="orange" className="font-bold border-none">Yêu thích</Tag> */}
                </div>
                <Title level={2} className="!mt-0 !mb-4 leading-tight">
                  {product.name} <br></br>
                  <Text type="secondary" className="text-xs">{selectedVariant?.sku || product.slug}</Text>
                </Title>
                <div className="flex items-center gap-6 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Rate disabled allowHalf value={averageRating} className="text-sm" />
                    <Text className="text-primary font-bold underline">{averageRating.toFixed(1)}</Text>
                  </div>
                  <Divider type="vertical" className="bg-slate-200 h-4" />
                  <Text><span className="font-bold border-b border-slate-800">{reviews.length}</span> đánh giá</Text>
                  <Divider type="vertical" className="bg-slate-200 h-4" />
                  <Text><span className="font-bold border-b border-slate-800">{product.shop?.name || 'OpenMarket'}</span></Text>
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

              <div className="rounded-xl border border-orange-100 bg-orange-50/40 p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <GiftOutlined className="text-primary" />
                    <Text strong>Khuyến mãi áp dụng cho sản phẩm này</Text>
                  </div>
                  <Text type="secondary" className="text-xs">
                    {promotions.length} ưu đãi
                  </Text>
                </div>

                {isPromotionLoading ? (
                  <Text type="secondary">Đang tải khuyến mãi...</Text>
                ) : promotions.length === 0 ? (
                  <Text type="secondary">Hiện chưa có khuyến mãi khả dụng.</Text>
                ) : (
                  <div className="space-y-2">
                    {promotions.slice(0, 4).map((promotion) => {
                      const isOwned = ownedPromotionIds.has(promotion.id);
                      return (
                        <div
                          key={promotion.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-orange-100 bg-white px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Text strong className="truncate">{promotion.name}</Text>
                              <Tag color="orange" className="m-0">
                                Giảm {formatPromotionDiscount(promotion)}
                              </Tag>
                              {promotion.code ? (
                                <Tag color="geekblue" className="m-0">{promotion.code}</Tag>
                              ) : null}
                            </div>
                            <Text type="secondary" className="text-xs">
                              HSD: {new Date(promotion.end_at).toLocaleString('vi-VN')}
                            </Text>
                          </div>

                          <Space>
                            {isOwned ? (
                              <Button size="small" icon={<CopyOutlined />} onClick={() => void handleCopyCode(promotion.code)}>
                                Sao chép mã
                              </Button>
                            ) : (
                              <Button size="small" type="primary" onClick={() => void handleCollectPromotion(promotion.id)}>
                                Lưu voucher
                              </Button>
                            )}
                          </Space>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Variations */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Text className="w-24 text-slate-500">Biến thể</Text>
                  <Space wrap>
                    {(product.variants || []).map((variant: ProductVariantView, index: number) => (
                      <Button
                        key={variant.id}
                        className={`rounded-md px-6 ${selectedVariant?.id === variant.id
                          ? 'border-primary text-primary bg-orange-50'
                          : ''
                          }`}
                        onClick={() => {
                          setSelectedVariant(variant);
                          setQuantity(1);
                        }}
                      >
                        {getVariantLabel(variant, index)}
                      </Button>
                    ))}
                  </Space>
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4">
                <Text className="w-24 text-slate-500">Số lượng</Text>
                <Space>
                  <InputNumber
                    min={1}
                    max={Math.max(1, totalStock)}
                    value={quantity}
                    onChange={(v) => setQuantity(v || 1)}
                    className="rounded-md"
                    disabled={!selectedVariant?.id || totalStock === 0}
                  />
                  <Text type="secondary" className="text-xs">{totalStock} sản phẩm có sẵn</Text>
                </Space>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 pt-6">
                <Button
                  size="large"
                  icon={<ShoppingCartOutlined />}
                  className="h-14 px-8 border-primary text-primary font-bold bg-orange-50 hover:bg-orange-100 flex-1 md:flex-none"
                  onClick={handleAddToCart}
                  disabled={!canBuy}
                >
                  Thêm vào giỏ hàng
                </Button>
                <Button
                  type="primary"
                  size="large"
                  className="h-14 px-12 font-bold flex-1 md:flex-none"
                  onClick={handleBuyNow}
                  disabled={!canBuy}
                >
                  Mua ngay
                </Button>
                <Button
                  size="large"
                  icon={<ExclamationCircleOutlined />}
                  className="h-14 px-8 font-bold"
                  onClick={() => openComplaintModal('product', product.id)}
                >
                  Báo cáo sản phẩm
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
              <Title level={4} className="!m-0">{product.shop?.name || 'OpenMarket Flagship Store'}</Title>
              <div className="flex items-center gap-2 mt-1">
                <Tag color="blue" className="rounded-full px-2 text-[10px]">Official</Tag>
                <Text type="secondary" className="text-xs">Online 5 phút trước</Text>
              </div>
              <div className="flex gap-2 mt-3">
                <Button icon={<ShopOutlined />} size="small" className="rounded-md" onClick={handleViewShop}>Xem Shop</Button>
                <Button size="small" className="rounded-md" onClick={handleChatWithSeller}>Chat với người bán</Button>
                <Button icon={<ShareAltOutlined />} size="small" className="rounded-md" onClick={handleShareProduct}>Chia sẻ</Button>
              </div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-8 text-center md:text-left px-4">
            <div>
              <Text type="secondary" className="text-xs">Đánh giá:</Text>
              <Title level={5} className="!m-0 text-primary">{averageRating.toFixed(1)} / 5.0</Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Sản phẩm:</Text>
              <Title level={5} className="!m-0 text-primary">
                {isLoadingMetrics ? 'Đang tải...' : shopMetrics?.product_quality_score ? `${shopMetrics.product_quality_score.toFixed(1)}/100` : 'N/A'}
              </Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Tỷ lệ phản hồi:</Text>
              <Title level={5} className="!m-0 text-primary">
                {isLoadingMetrics ? 'Đang tải...' : shopMetrics?.response_rate ? `${shopMetrics.response_rate.toFixed(1)}%` : 'N/A'}
              </Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Tham gia:</Text>
              <Title level={5} className="!m-0 text-primary">
                {isLoadingMetrics ? 'Đang tải...' : shopMetrics?.created_at ? new Date(shopMetrics.created_at).toLocaleDateString('vi-VN') : 'N/A'}
              </Title>
            </div>
            <div>
              <Text type="secondary" className="text-xs">Người theo dõi:</Text>
              <Title level={5} className="!m-0 text-primary">
                {isLoadingMetrics ? 'Đang tải...' : shopMetrics?.followers_count !== undefined ? shopMetrics.followers_count : 'N/A'}
              </Title>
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
                      </Paragraph>
                    </div>
                    <div>
                      <Title level={5} className="bg-slate-50 p-2 pl-4 rounded-md border-l-4 border-primary">Thông số kỹ thuật</Title>
                      <table className="w-full mt-4 border-collapse">
                        <tbody>
                          {[
                            ['Danh mục', product.category?.name || 'N/A'],
                            ['Shop', product.shop?.name || 'N/A'],
                            ['Slug', product.slug],
                            ['Biến thể', String(product.variants?.length || 0)],
                            ['Kho khả dụng', String((product.variants || []).reduce((sum, item) => sum + Number(item.stock || 0), 0))],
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
              label: <span className="px-6 font-bold text-base">ĐÁNH GIÁ ({reviews.length})</span>,
              children: (
                <div className="p-8">
                  <Card className="rounded-xl border-slate-100 mb-6">
                    <Title level={5}>Viết đánh giá của bạn</Title>
                    <Space direction="vertical" size={12} className="w-full">
                      <Rate value={reviewRating} onChange={setReviewRating} />
                      <Input.TextArea
                        rows={4}
                        maxLength={1000}
                        value={reviewComment}
                        onChange={(event) => setReviewComment(event.target.value)}
                        placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này"
                      />
                      <div>
                        <Button
                          type="primary"
                          onClick={handleSubmitReview}
                          loading={isSubmittingReview}
                        >
                          Gửi đánh giá
                        </Button>
                      </div>
                    </Space>
                  </Card>

                  {isReviewsLoading ? (
                    <div className="text-center py-8">Đang tải đánh giá...</div>
                  ) : reviews.length === 0 ? (
                    <Empty description="Chưa có đánh giá nào cho sản phẩm này" />
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((review) => {
                        const reviewStat = reviewVotes[review.id] ?? { helpful: 0, notHelpful: 0 };
                        const myVote = myVotes[review.id] ?? 0;
                        const authorName = review.user?.full_name || review.user_name || 'Người dùng';

                        return (
                          <Card key={review.id} className="rounded-xl border-slate-100">
                            <div className="flex items-center justify-between mb-2 gap-4">
                              <Text strong>{authorName}</Text>
                              <Rate disabled value={review.rating} />
                            </div>

                            <Paragraph className="!mb-2">{review.comment || 'Không có nội dung'}</Paragraph>

                            <div className="flex items-center gap-2 flex-wrap">
                              <Button
                                size="small"
                                icon={<LikeOutlined />}
                                type={myVote === 1 ? 'primary' : 'default'}
                                onClick={() => handleVoteReview(review.id, 1)}
                              >
                                Hữu ích ({reviewStat.helpful})
                              </Button>
                              <Button
                                size="small"
                                icon={<DislikeOutlined />}
                                danger={myVote === -1}
                                onClick={() => handleVoteReview(review.id, -1)}
                              >
                                Không hữu ích ({reviewStat.notHelpful})
                              </Button>
                              <Button
                                size="small"
                                icon={<ExclamationCircleOutlined />}
                                onClick={() => openComplaintModal('review', review.id)}
                              >
                                Báo cáo
                              </Button>
                            </div>

                            <Text type="secondary" className="text-xs block mt-2">
                              {new Date(review.created_at || review.createdAt).toLocaleString('vi-VN')}
                            </Text>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </div>
              )
            }
          ]}
        />
      </div>

      {/* Related Products */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-6 px-2">
          <Title level={4} className="!m-0 uppercase tracking-wide">Sản phẩm tương tự</Title>
          <Button type="link" className="text-primary font-bold" onClick={handleViewAllSimilar}>Xem tất cả</Button>
        </div>
        <Row gutter={[16, 16]}>
          {isRelatedLoading ? (
            <Col span={24}>
              <div className="py-8 text-center">Đang tải sản phẩm tương tự...</div>
            </Col>
          ) : similarProducts.length === 0 ? (
            <Col span={24}>
              <Empty description="Chưa có sản phẩm tương tự" />
            </Col>
          ) : (
            similarProducts.map((relatedProduct) => (
              <Col key={relatedProduct.id} xs={12} sm={8} md={6} lg={4}>
                <ProductCard product={relatedProduct} />
              </Col>
            ))
          )}
        </Row>
      </div>

      <ComplaintModal
        visible={isComplaintOpen}
        onCancel={() => setIsComplaintOpen(false)}
        onSuccess={() => setIsComplaintOpen(false)}
        targetId={complaintTargetId}
        targetType={complaintTargetType}
        title={complaintTargetType === 'product' ? 'Báo cáo sản phẩm' : 'Báo cáo đánh giá'}
      />
    </div>
  );
};

export default ProductDetailPage;