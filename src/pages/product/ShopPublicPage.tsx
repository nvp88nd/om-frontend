import ProductCard from '@/components/common/ProductCard';
import type { Product, Shop } from '@/interfaces';
import { productApi, shopApi } from '@/services';
import { Breadcrumb, Col, Empty, Row, Skeleton, Tag, Typography, message } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const getFullImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    return url;
};

const ShopPublicPage = () => {
    const { shopId } = useParams();
    const [shop, setShop] = useState<Shop | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        if (!shopId) {
            setShop(null);
            setProducts([]);
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        try {
            const [shopData, productsData] = await Promise.all([
                shopApi.getShopById(shopId),
                productApi.getProducts({ page: 1, limit: 24, shop_id: shopId }),
            ]);

            setShop(shopData);
            setProducts(productsData?.items || []);
        } catch (error: any) {
            message.error(error.message || 'Không thể tải thông tin shop');
            setShop(null);
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    }, [shopId]);

    useEffect(() => {
        void fetchData();
    }, [fetchData]);

    if (isLoading) {
        return <Skeleton active paragraph={{ rows: 8 }} />;
    }

    if (!shop) {
        return <Empty description="Không tìm thấy shop" />;
    }

    return (
        <div className="space-y-6 pb-8">
            <Breadcrumb
                items={[
                    { title: <Link to="/">Trang chu</Link> },
                    { title: <Link to="/products">Sản phẩm</Link> },
                    { title: shop.name },
                ]}
            />

            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                        <Title level={3} className="!m-0">{shop.name}</Title>
                        <Text type="secondary">Slug: {shop.slug}</Text>
                    </div>
                    <Tag color={Number(shop.status) === 1 ? 'green' : 'orange'}>
                        {Number(shop.status) === 1 ? 'Đang hoạt động' : 'Đang chờ duyệt'}
                    </Tag>
                </div>

                {shop.description ? (
                    <Paragraph className="!mt-4 !mb-0 text-slate-600">{shop.description}</Paragraph>
                ) : null}

                {shop.address ? (
                    <Text className="block mt-2 text-slate-500">Địa chỉ: {shop.address}</Text>
                ) : null}
            </div>

            <div>
                <Title level={4} className="!mb-4">Sản phẩm của shop ({products.length})</Title>
                {products.length === 0 ? (
                    <Empty description="Shop chưa có sản phẩm nào" />
                ) : (
                    <Row gutter={[16, 16]}>
                        {products.map((product) => (
                            <Col key={product.id} xs={12} sm={8} md={6} lg={6}>
                                <ProductCard product={product} />
                            </Col>
                        ))}
                    </Row>
                )}
            </div>
        </div>
    );
};

export default ShopPublicPage;
