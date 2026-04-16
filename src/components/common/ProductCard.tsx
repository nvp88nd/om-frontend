import type { Product } from '@/interfaces';
import { Card, Rate, Tag, Typography } from 'antd';
import { Link } from 'react-router-dom';

const { Text, Paragraph } = Typography;

interface ProductCardProps {
  product: Product;
  loading?: boolean;
}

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

const ProductCard = ({ product, loading }: ProductCardProps) => {
  const images = Array.isArray(product.images) ? product.images : [];
  const mainImage =
    images.find((img) => img.is_main)?.image_url ||
    images[0]?.image_url ||
    `https://picsum.photos/seed/openmarket-product-${product.id}/640/640`;

  const seed = hashToNumber(product.id || product.name);
  const soldCount = 80 + (seed % 3000);
  const mockRating = Number((4 + (seed % 11) / 10).toFixed(1));
  const safePrice = Number.isFinite(product.base_price) ? product.base_price : 0;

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
              <Rate disabled allowHalf value={mockRating} style={{ fontSize: 12 }} className="flex items-center" />
              <span className="text-[10px] text-slate-400">({mockRating})</span>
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
