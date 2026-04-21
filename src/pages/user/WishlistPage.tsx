import { Button, Card, Col, Empty, Image, Rate, Row, Space, Typography, message } from 'antd';
import { DeleteOutlined, HeartFilled, ShoppingCartOutlined } from '@ant-design/icons';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productApi } from '@/services';
import { useCart } from '@/contexts/CartContext';
import type { Product } from '@/interfaces/product.interface';

const { Title, Text } = Typography;

const getFullImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};

const WISHLIST_STORAGE_KEY = 'wishlist_product_ids';

const readWishlistIds = (): string[] => {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item) => typeof item === 'string');
    }
    return [];
  } catch {
    return [];
  }
};

const saveWishlistIds = (ids: string[]) => {
  localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
};

const WishlistPage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [items, setItems] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    setWishlistIds(readWishlistIds());
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        if (wishlistIds.length > 0) {
          const responses = await Promise.all(wishlistIds.map((id) => productApi.getProductById(id).catch(() => null)));
          const validItems = responses.filter(Boolean) as Product[];
          setItems(validItems);
        } else {
          const result = await productApi.getProducts({ page: 1, limit: 8 });
          setItems(result.items ?? []);
        }
      } catch (error: any) {
        message.error(error.message || 'Không thể tải danh sách yêu thích');
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [wishlistIds]);

  const removeFromWishlist = (id: string) => {
    const next = wishlistIds.filter((item) => item !== id);
    setWishlistIds(next);
    saveWishlistIds(next);
    setItems((prev) => prev.filter((item) => item.id !== id));
    message.success('Đã xóa khỏi danh sách yêu thích');
  };

  const handleAddToCart = async (product: Product) => {
    const variant = product.variants?.[0];
    if (!variant?.id) {
      message.warning('Sản phẩm chưa có biến thể để thêm vào giỏ');
      return;
    }

    try {
      await addToCart({ variant_id: variant.id, quantity: 1 });
      message.success('Đã thêm vào giỏ hàng');
    } catch (error: any) {
      message.error(error.message || 'Không thể thêm vào giỏ hàng');
    }
  };

  const isSuggestionMode = useMemo(() => wishlistIds.length === 0, [wishlistIds.length]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={3} className="!m-0 font-black flex items-center gap-2">
          <HeartFilled className="text-red-500" /> Sản phẩm yêu thích
        </Title>
        <Text type="secondary">{items.length} sản phẩm</Text>
      </div>

      {isSuggestionMode && (
        <Card className="rounded-2xl border-none shadow-sm">
          <Text type="secondary">
            Bạn chưa lưu sản phẩm yêu thích. Hệ thống đang hiển thị sản phẩm gợi ý từ API để bạn tham khảo.
          </Text>
        </Card>
      )}

      {items.length > 0 ? (
        <Row gutter={[16, 16]}>
          {items.map((item) => {
            const mainImageUrl = item.images?.find(img => img.is_main)?.image_url || item.images?.[0]?.image_url;
            const image = getFullImageUrl(mainImageUrl) || 'https://placehold.co/400x400/png';
            return (
              <Col key={item.id} xs={24} sm={12} lg={8} xl={6}>
                <Card
                  loading={isLoading}
                  hoverable
                  className="rounded-2xl border-none shadow-sm overflow-hidden group"
                  cover={
                    <div className="relative overflow-hidden aspect-square">
                      <Image
                        src={image}
                        preview={false}
                        className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                        onClick={() => navigate(`/products/${item.id}`)}
                      />
                      {!isSuggestionMode && (
                        <Button
                          type="text"
                          icon={<DeleteOutlined className="text-red-500" />}
                          className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full shadow-sm"
                          onClick={(event) => {
                            event.stopPropagation();
                            removeFromWishlist(item.id);
                          }}
                        />
                      )}
                    </div>
                  }
                >
                  <div className="space-y-2">
                    <Text
                      strong
                      className="line-clamp-2 h-10 hover:text-primary cursor-pointer"
                      onClick={() => navigate(`/products/${item.id}`)}
                    >
                      {item.name}
                    </Text>
                    <div className="flex items-center gap-2">
                      <Rate disabled value={5} className="text-[10px]" />
                      <Text type="secondary" className="text-[10px]">(API)</Text>
                    </div>
                    <Text strong className="text-primary text-lg block">
                      {Number(item.base_price || 0).toLocaleString('vi-VN')} đ
                    </Text>
                    <Button
                      type="primary"
                      icon={<ShoppingCartOutlined />}
                      block
                      className="rounded-xl font-bold mt-2"
                      onClick={() => handleAddToCart(item)}
                    >
                      Thêm vào giỏ
                    </Button>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      ) : (
        <Card className="rounded-2xl border-none shadow-sm py-20">
          <Empty
            description="Chưa có sản phẩm yêu thích nào"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Space>
              <Button onClick={() => navigate('/products')}>Mua sắm ngay</Button>
            </Space>
          </Empty>
        </Card>
      )}
    </div>
  );
};

export default WishlistPage;