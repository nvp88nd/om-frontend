import ProductCard from '@/components/common/ProductCard';
import type { Product, ProductFilter } from '@/interfaces';
import { productApi } from '@/services';
import { AppstoreOutlined, FilterOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Breadcrumb, Button, Checkbox, Col, Empty, Input, Layout, Pagination, Rate, Row, Select, Slider, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';

const { Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;

const ProductListPage = () => {
  const { categoryId } = useParams();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewViewMode] = useState<'grid' | 'list'>('grid');
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const filter: ProductFilter = {
        page: currentPage,
        limit: 12,
        search: query || undefined,
        category_id: categoryId,
      };
      const data = await productApi.getProducts(filter);
      // Giả lập dữ liệu vì API có thể chưa có thật hoặc rỗng
      if (data && data.length > 0) {
        setProducts(data);
        setTotal(100); // Giả lập tổng số
      } else {
        // Mock data để demo giao diện
        const mockProducts: any[] = Array.from({ length: 8 }).map((_, i) => ({
          id: `prod-${i}`,
          name: `Sản phẩm mẫu OpenMarket ${i + 1} - Chất lượng cao cấp, giao hàng nhanh`,
          base_price: 150000 + i * 50000,
          images: [{ image_url: 'https://picsum.photos/400/400?random=' + i, is_main: true }],
          rating: 4.5,
        }));
        setProducts(mockProducts);
        setTotal(40);
      }
    } catch (error) {
      console.error('Failed to fetch products');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryId, query, currentPage]);

  return (
    <div className="container mx-auto">
      {/* Breadcrumb */}
      <div className="py-4">
        <Breadcrumb items={[
          { title: <a href="/">Trang chủ</a> },
          { title: query ? `Tìm kiếm: "${query}"` : 'Tất cả sản phẩm' },
        ]} />
      </div>

      <Layout className="bg-transparent gap-6">
        {/* Sidebar Filters */}
        <Sider 
          width={260} 
          theme="light"
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hidden lg:block h-fit sticky top-24"
          style={{ background: '#fff' }}
        >
          <div className="flex items-center gap-2 mb-6 text-slate-800">
            <FilterOutlined className="text-primary" />
            <span className="font-bold text-base uppercase tracking-wider">Bộ lọc tìm kiếm</span>
          </div>

          <div className="mb-8">
            <Title level={5} className="!mb-4 text-sm font-bold">Theo Danh Mục</Title>
            <div className="flex flex-col gap-2">
              <Checkbox>Thời trang nam</Checkbox>
              <Checkbox>Điện thoại & Phụ kiện</Checkbox>
              <Checkbox>Thiết bị điện tử</Checkbox>
              <Checkbox>Nhà cửa & Đời sống</Checkbox>
            </div>
          </div>

          <div className="mb-8">
            <Title level={5} className="!mb-4 text-sm font-bold">Khoảng Giá (VND)</Title>
            <Slider range defaultValue={[0, 10000000]} max={20000000} step={100000} />
            <div className="flex items-center gap-2 mt-2">
              <Input placeholder="Từ" size="small" className="rounded" />
              <span>-</span>
              <Input placeholder="Đến" size="small" className="rounded" />
            </div>
            <Button type="primary" block className="mt-4 rounded-md font-bold">Áp dụng</Button>
          </div>

          <div className="mb-8">
            <Title level={5} className="!mb-4 text-sm font-bold">Đánh giá</Title>
            <div className="flex flex-col gap-2">
              {[5, 4, 3].map(star => (
                <div key={star} className="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors">
                  <Rate disabled defaultValue={star} className="text-xs" />
                  <span className="text-xs text-slate-500">{star === 5 ? '' : 'trở lên'}</span>
                </div>
              ))}
            </div>
          </div>

          <Button block className="rounded-md border-slate-200 text-slate-500">Xóa tất cả bộ lọc</Button>
        </Sider>

        {/* Main Content */}
        <Content>
          {/* Toolbar */}
          <div className="bg-white p-4 rounded-2xl mb-6 shadow-sm border border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Text className="text-slate-500">Sắp xếp theo:</Text>
              <div className="flex gap-2 flex-wrap">
                <Button type="primary" className="rounded-md px-6">Phổ biến</Button>
                <Button className="rounded-md px-6 border-slate-200">Mới nhất</Button>
                <Button className="rounded-md px-6 border-slate-200">Bán chạy</Button>
                <Select defaultValue="price-asc" className="w-40" bordered={false}>
                  <Option value="price-asc">Giá: Thấp đến Cao</Option>
                  <Option value="price-desc">Giá: Cao đến Thấp</Option>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2 border-l border-slate-100 pl-4">
              <Button
                icon={<AppstoreOutlined />}
                type={viewMode === 'grid' ? 'primary' : 'text'}
                onClick={() => setViewViewMode('grid')}
              />
              <Button
                icon={<UnorderedListOutlined />}
                type={viewMode === 'list' ? 'primary' : 'text'}
                onClick={() => setViewViewMode('list')}
              />
            </div>
          </div>

          {/* Product Grid */}
          {products.length > 0 ? (
            <>
              <Row gutter={[16, 16]}>
                {products.map(product => (
                  <Col key={product.id} xs={12} sm={8} md={8} lg={6}>
                    <ProductCard product={product} loading={isLoading} />
                  </Col>
                ))}
              </Row>

              <div className="mt-12 flex justify-center">
                <Pagination
                  current={currentPage}
                  total={total}
                  pageSize={12}
                  onChange={(page) => setCurrentPage(page)}
                  showSizeChanger={false}
                  className="bg-white p-4 rounded-xl shadow-sm border border-slate-100"
                />
              </div>
            </>
          ) : (
            <div className="bg-white py-20 rounded-2xl shadow-sm border border-slate-100">
              <Empty description="Không tìm thấy sản phẩm nào khớp với bộ lọc của bạn" />
            </div>
          )}
        </Content>
      </Layout>
    </div>
  );
};

export default ProductListPage;
