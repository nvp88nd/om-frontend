import type { Product } from '@/interfaces';
import { Card, Rate, Tag, Typography } from 'antd';
import { Link } from 'react-router-dom';

const { Text, Paragraph } = Typography;

interface ProductCardProps {
  product: Product;
  loading?: boolean;
}

const ProductCard = ({ product, loading }: ProductCardProps) => {
  const mainImage = product.images.find(img => img.is_main)?.image_url || product.images[0]?.image_url;

  // Format price to VND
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
            {product.base_price > 1000000 && (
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
              <Rate
                disabled
                defaultValue={4.5}
                style={{ fontSize: 12 }}
                className="flex items-center"
              />
              <span className="text-[10px] text-slate-400">(128)</span>
            </div>

            <div className="flex items-center justify-between">
              <Text className="text-primary font-bold text-base">
                {formatPrice(product.base_price)}
              </Text>
              <Text type="secondary" className="text-[10px]">Đã bán 1.2k</Text>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default ProductCard;
