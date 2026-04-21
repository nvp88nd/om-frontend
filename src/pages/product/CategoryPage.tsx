import { AppstoreOutlined, RightOutlined } from '@ant-design/icons';
import { Breadcrumb, Card, Col, Row, Tag, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { Category } from '@/interfaces/product.interface';
import { productApi } from '@/services';

const { Title, Text } = Typography;

const getFullImageUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return url;
};

const CategoryPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await productApi.getCategories();
        setCategories(data ?? []);
      } catch {
        setCategories([]);
      }
    };

    fetchCategories();
  }, []);

  const displayCategories = useMemo(
    () =>
      categories.map((category, index) => ({
        ...category,
        icon: 'Category',
        image: `https://picsum.photos/400/240?random=${index + 200}`,
      })),
    [categories],
  );

  return (
    <div className="space-y-8 pb-10">
      <Breadcrumb
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: 'Tất cả danh mục' },
        ]}
      />

      <div>
        <Title level={2} className="!m-0 font-black flex items-center gap-3">
          <AppstoreOutlined className="text-primary" /> Tất cả danh mục
        </Title>
        <Text type="secondary">Khám phá hàng ngàn sản phẩm theo từng ngành hàng</Text>
      </div>

      <Row gutter={[24, 24]}>
        {displayCategories.map((category) => (
          <Col key={category.id} xs={24} sm={12} lg={8} xl={6}>
            <Card
              hoverable
              className="rounded-2xl border-none shadow-sm overflow-hidden group h-full"
              onClick={() => navigate(`/categories/${category.id}`)}
              bodyStyle={{ padding: 0 }}
            >
              <div className="flex flex-col h-full">
                <div className="aspect-[16/9] overflow-hidden relative">
                  <img
                    src={getFullImageUrl(category.image)}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <span className="text-white text-sm font-semibold tracking-wide uppercase">{category.icon}</span>
                  </div>
                </div>

                <div className="p-5 flex-1">
                  <div className="flex justify-between items-center mb-3">
                    <Title level={4} className="!m-0 group-hover:text-primary transition-colors">
                      {category.name}
                    </Title>
                    <RightOutlined className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Tag className="bg-slate-50 border-none rounded-full px-3 text-slate-500 text-xs py-0.5">
                      {category.slug}
                    </Tag>
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default CategoryPage;