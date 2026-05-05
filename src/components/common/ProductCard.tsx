import type { Product } from '@/interfaces';
import { Card, Rate, Tag, Typography } from 'antd';
import { Link } from 'react-router-dom';

const { Text, Paragraph } = Typography;

interface ProductCardProps {
  product: Product;
  loading?: boolean;
}

const formatCompactNumber = (value: number | string) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace('.0', '')}m+`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace('.0', '')}k+`;
  return `${num}`;
};

const getFullImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};

const ProductCard = ({ product, loading }: ProductCardProps) => {
  const images = Array.isArray(product.images) ? product.images : [];
  const mainImageUrl =
    images.find((img) => img.is_main)?.image_url ||
    images[0]?.image_url;

  const mainImage = mainImageUrl
    ? getFullImageUrl(mainImageUrl)
    : `https://picsum.photos/seed/openmarket-product-${product.id}/640/640`;

  const soldCount = Number(product.sold_count ?? (product as any).soldCount ?? 0);
  const rating = Number(product.average_rating || 0);
  const safePrice = Number(product.base_price || 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  return (
    <Link to={`/products/${product.id}`}>
      <Card
        hoverable
        loading={loading}
        className="h-full rounded-xl overflow-hidden border-slate-100 group shadow-none hover:shadow-xl hover:shadow-orange-900/5 transition-all duration-300"
        bodyStyle={{ padding: '12px' }}
        cover={
          <div className="aspect-square overflow-hidden bg-slate-100 relative">
            <img
              alt={product.name}
              src={mainImage}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            {safePrice > 1000000 && (
              <Tag color="red" className="absolute top-2 left-2 m-0 rounded-md border-none font-bold">
                HOT
              </Tag>
            )}
          </div>
        }
      >
        <div className="flex flex-col justify-between">
          <Paragraph
            ellipsis={{ rows: 2 }}
            className="!mb-1 font-medium text-slate-800 group-hover:text-primary transition-colors h-10"
          >
            {product.name}
          </Paragraph>

          <div>
            <div className="flex items-center gap-1 mb-1">
              <Rate disabled allowHalf value={rating} style={{ fontSize: 12 }} className="flex items-center" />
              <span className="text-[10px] text-slate-400">({rating > 0 ? rating.toFixed(1) : 'N/A'})</span>
            </div>

            <div className="flex items-center justify-between">
              <Text className="text-primary font-bold text-base">{formatPrice(safePrice)}</Text>
              <Text type="secondary" className="text-[10px]">
                Đã bán {formatCompactNumber(soldCount)}
              </Text>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default ProductCard;
