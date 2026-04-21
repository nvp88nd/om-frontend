import ProductCard from '@/components/common/ProductCard';
import type { Category, Product, ProductFilter } from '@/interfaces';
import { productApi } from '@/services';
import { AppstoreOutlined, FilterOutlined, ReloadOutlined, UnorderedListOutlined } from '@ant-design/icons';
import {
    Breadcrumb,
    Button,
    Card,
    Col,
    Empty,
    Input,
    InputNumber,
    Layout,
    Pagination,
    Row,
    Select,
    Slider,
    Space,
    Spin,
    Tag,
    Typography,
    message,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

const { Content, Sider } = Layout;
const { Text } = Typography;

const PAGE_SIZE = 12;
const PRICE_MAX = 20000000;

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc';

const SORT_MAP: Record<SortKey, { sortBy: ProductFilter['sortBy']; sortOrder: ProductFilter['sortOrder'] }> = {
    newest: { sortBy: 'created_at', sortOrder: 'DESC' },
    'price-asc': { sortBy: 'base_price', sortOrder: 'ASC' },
    'price-desc': { sortBy: 'base_price', sortOrder: 'DESC' },
    'name-asc': { sortBy: 'name', sortOrder: 'ASC' },
    'name-desc': { sortBy: 'name', sortOrder: 'DESC' },
};

const parseNumber = (value: string | null) => {
    if (!value) return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
};

const parsePage = (value: string | null) => {
    const page = Number(value);
    return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
};

const formatPrice = (value: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);

const ProductListPage = () => {
    const { categoryId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCategoryLoading, setIsCategoryLoading] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [total, setTotal] = useState(0);

    const currentPage = useMemo(() => parsePage(searchParams.get('page')), [searchParams]);
    const keyword = (searchParams.get('q') || '').trim();
    const selectedCategoryId = categoryId || searchParams.get('category') || '';
    const minPrice = parseNumber(searchParams.get('minPrice'));
    const maxPrice = parseNumber(searchParams.get('maxPrice'));
    const sortKey = (searchParams.get('sort') as SortKey) || 'newest';
    const activeSort: SortKey = SORT_MAP[sortKey] ? sortKey : 'newest';

    const [searchInput, setSearchInput] = useState(keyword);
    const [draftMinPrice, setDraftMinPrice] = useState<number | null>(minPrice ?? null);
    const [draftMaxPrice, setDraftMaxPrice] = useState<number | null>(maxPrice ?? null);

    useEffect(() => {
        setSearchInput(keyword);
    }, [keyword]);

    useEffect(() => {
        setDraftMinPrice(minPrice ?? null);
        setDraftMaxPrice(maxPrice ?? null);
    }, [minPrice, maxPrice]);

    const updateSearchParams = useCallback(
        (nextValues: Record<string, string | number | null | undefined>, resetPage = true) => {
            const nextParams = new URLSearchParams(searchParams);

            Object.entries(nextValues).forEach(([key, value]) => {
                if (value === undefined || value === null || value === '') {
                    nextParams.delete(key);
                } else {
                    nextParams.set(key, String(value));
                }
            });

            if (resetPage) {
                nextParams.delete('page');
            }

            setSearchParams(nextParams);
        },
        [searchParams, setSearchParams],
    );

    const fetchProducts = useCallback(async () => {
        setIsLoading(true);

        try {
            const sortConfig = SORT_MAP[activeSort] || SORT_MAP.newest;
            const filter: ProductFilter = {
                page: currentPage,
                limit: PAGE_SIZE,
                search: keyword || undefined,
                category_id: selectedCategoryId || undefined,
                minPrice,
                maxPrice,
                sortBy: sortConfig.sortBy,
                sortOrder: sortConfig.sortOrder,
            };

            const data = await productApi.getProducts(filter);
            setProducts(data.items ?? []);
            setTotal(data.total ?? 0);
        } catch (error) {
            console.error('Failed to fetch products:', error);
            setProducts([]);
            setTotal(0);
            message.error('Không thể tải danh sách sản phẩm. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    }, [activeSort, currentPage, keyword, maxPrice, minPrice, selectedCategoryId]);

    const fetchCategories = useCallback(async () => {
        setIsCategoryLoading(true);
        try {
            const data = await productApi.getCategories();
            setCategories(data ?? []);
        } catch {
            setCategories([]);
        } finally {
            setIsCategoryLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        void fetchCategories();
    }, [fetchCategories]);

    const selectedCategoryName = useMemo(
        () => categories.find((item) => item.id === selectedCategoryId)?.name,
        [categories, selectedCategoryId],
    );

    const handleSearch = () => {
        updateSearchParams({ q: searchInput.trim() || null });
    };

    const handleApplyPrice = () => {
        const normalizedMin = draftMinPrice ?? undefined;
        const normalizedMax = draftMaxPrice ?? undefined;

        if (normalizedMin !== undefined && normalizedMax !== undefined && normalizedMin > normalizedMax) {
            message.warning('Giá tối thiểu không được lớn hơn giá tối đa.');
            return;
        }

        updateSearchParams({ minPrice: normalizedMin, maxPrice: normalizedMax });
    };

    const handleResetFilters = () => {
        setSearchInput('');
        setDraftMinPrice(null);
        setDraftMaxPrice(null);

        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('q');
        nextParams.delete('category');
        nextParams.delete('minPrice');
        nextParams.delete('maxPrice');
        nextParams.delete('sort');
        nextParams.delete('page');
        setSearchParams(nextParams);
    };

    const sliderValue: [number, number] = [
        Math.min(Math.max(draftMinPrice ?? 0, 0), PRICE_MAX),
        Math.min(Math.max(draftMaxPrice ?? PRICE_MAX, 0), PRICE_MAX),
    ];

    return (
        <div className="container mx-auto pb-8">
            <div className="py-4">
                <Breadcrumb
                    items={[
                        { title: <Link to="/">Trang chủ</Link> },
                        { title: keyword ? `Kết quả: "${keyword}"` : 'Tất cả sản phẩm' },
                    ]}
                />
            </div>

            <Layout className="bg-transparent gap-6">
                <Sider
                    width={280}
                    theme="light"
                    className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hidden lg:block h-fit sticky top-24"
                    style={{ background: '#fff' }}
                >
                    <div className="flex items-center gap-2 mb-5 text-slate-800">
                        <FilterOutlined className="text-primary" />
                        <span className="font-bold text-base uppercase tracking-wider">Bộ lọc tìm kiếm</span>
                    </div>

                    <Space direction="vertical" size={16} className="w-full">
                        <div>
                            <Text className="font-semibold">Từ khóa</Text>
                            <Input.Search
                                className="mt-2"
                                placeholder="Nhập từ khóa"
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                                onSearch={handleSearch}
                                enterButton="Tìm"
                                allowClear
                            />
                        </div>

                        {!categoryId && (
                            <div>
                                <Text className="font-semibold">Danh mục</Text>
                                <Select
                                    className="w-full mt-2"
                                    placeholder="Chọn danh mục"
                                    value={selectedCategoryId || undefined}
                                    loading={isCategoryLoading}
                                    allowClear
                                    options={categories.map((category) => ({ value: category.id, label: category.name }))}
                                    onChange={(value) => {
                                        updateSearchParams({ category: value || null });
                                    }}
                                />
                            </div>
                        )}

                        <div>
                            <Text className="font-semibold">Khoảng giá</Text>
                            <Slider
                                range
                                className="mt-2"
                                min={0}
                                max={PRICE_MAX}
                                step={100000}
                                value={sliderValue}
                                onChange={(value) => {
                                    const [nextMin, nextMax] = value as [number, number];
                                    setDraftMinPrice(nextMin);
                                    setDraftMaxPrice(nextMax);
                                }}
                            />
                            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                <InputNumber
                                    className="w-full"
                                    min={0}
                                    max={PRICE_MAX}
                                    value={draftMinPrice}
                                    placeholder="Từ"
                                    formatter={(value) => (value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '')}
                                    parser={(value) => Number((value || '').replace(/\./g, ''))}
                                    onChange={(value) => setDraftMinPrice(typeof value === 'number' ? value : null)}
                                />
                                <span>-</span>
                                <InputNumber
                                    className="w-full"
                                    min={0}
                                    max={PRICE_MAX}
                                    value={draftMaxPrice}
                                    placeholder="Đến"
                                    formatter={(value) => (value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '')}
                                    parser={(value) => Number((value || '').replace(/\./g, ''))}
                                    onChange={(value) => setDraftMaxPrice(typeof value === 'number' ? value : null)}
                                />
                            </div>
                            <Button type="primary" block className="mt-3" onClick={handleApplyPrice}>
                                Áp dụng giá
                            </Button>
                        </div>

                        <Button
                            block
                            icon={<ReloadOutlined />}
                            className="rounded-md border-slate-200 text-slate-600"
                            onClick={handleResetFilters}
                        >
                            Xóa tất cả bộ lọc
                        </Button>
                    </Space>
                </Sider>

                <Content>
                    <Card className="rounded-2xl mb-4 shadow-sm border border-slate-100" bodyStyle={{ padding: 16 }}>
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-3 flex-wrap">
                                <Text className="text-slate-500">Sắp xếp theo:</Text>
                                <Space wrap>
                                    <Button
                                        type={activeSort === 'newest' ? 'primary' : 'default'}
                                        onClick={() => updateSearchParams({ sort: 'newest' })}
                                    >
                                        Mới nhất
                                    </Button>
                                    <Button
                                        type={activeSort === 'price-asc' ? 'primary' : 'default'}
                                        onClick={() => updateSearchParams({ sort: 'price-asc' })}
                                    >
                                        Giá thấp
                                    </Button>
                                    <Button
                                        type={activeSort === 'price-desc' ? 'primary' : 'default'}
                                        onClick={() => updateSearchParams({ sort: 'price-desc' })}
                                    >
                                        Giá cao
                                    </Button>
                                    <Select
                                        value={activeSort}
                                        className="w-44"
                                        options={[
                                            { value: 'name-asc', label: 'Tên A-Z' },
                                            { value: 'name-desc', label: 'Tên Z-A' },
                                        ]}
                                        onChange={(value) => updateSearchParams({ sort: value as SortKey })}
                                    />
                                </Space>
                            </div>

                            <div className="flex items-center gap-2 border-l border-slate-100 pl-4">
                                <Button
                                    icon={<AppstoreOutlined />}
                                    type={viewMode === 'grid' ? 'primary' : 'text'}
                                    onClick={() => setViewMode('grid')}
                                />
                                <Button
                                    icon={<UnorderedListOutlined />}
                                    type={viewMode === 'list' ? 'primary' : 'text'}
                                    onClick={() => setViewMode('list')}
                                />
                            </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
                            <Space wrap>
                                {keyword && <Tag closable onClose={() => updateSearchParams({ q: null })}>Từ khóa: {keyword}</Tag>}
                                {selectedCategoryName && !categoryId && (
                                    <Tag closable onClose={() => updateSearchParams({ category: null })}>
                                        Danh mục: {selectedCategoryName}
                                    </Tag>
                                )}
                                {categoryId && selectedCategoryName && <Tag color="blue">Danh mục: {selectedCategoryName}</Tag>}
                                {(minPrice !== undefined || maxPrice !== undefined) && (
                                    <Tag closable onClose={() => updateSearchParams({ minPrice: null, maxPrice: null })}>
                                        Giá: {formatPrice(minPrice ?? 0)} - {formatPrice(maxPrice ?? PRICE_MAX)}
                                    </Tag>
                                )}
                            </Space>
                            <Text type="secondary">Tìm thấy {total} sản phẩm</Text>
                        </div>
                    </Card>

                    {isLoading ? (
                        <div className="bg-white rounded-2xl border border-slate-100 min-h-[300px] flex items-center justify-center">
                            <Spin size="large" />
                        </div>
                    ) : products.length > 0 ? (
                        <>
                            <Row gutter={[16, 16]}>
                                {products.map((product) => (
                                    <Col key={product.id} xs={12} sm={viewMode === 'grid' ? 8 : 12} md={viewMode === 'grid' ? 8 : 12} lg={viewMode === 'grid' ? 6 : 24}>
                                        <ProductCard product={product} />
                                    </Col>
                                ))}
                            </Row>

                            <div className="mt-10 flex justify-center">
                                <Pagination
                                    current={currentPage}
                                    total={total}
                                    pageSize={PAGE_SIZE}
                                    showSizeChanger={false}
                                    onChange={(page) => updateSearchParams({ page }, false)}
                                    className="bg-white px-4 py-3 rounded-xl shadow-sm border border-slate-100"
                                />
                            </div>
                        </>
                    ) : (
                        <div className="bg-white py-20 rounded-2xl shadow-sm border border-slate-100">
                            <Empty description="Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại" />
                        </div>
                    )}
                </Content>
            </Layout>
        </div>
    );
};

export default ProductListPage;
