import {
    EditOutlined,
    PlusOutlined,
    ReloadOutlined,
    SaveOutlined,
    ShopOutlined,
} from '@ant-design/icons';
import {
    Avatar,
    Button,
    Card,
    Col,
    Descriptions,
    Form,
    Input,
    Row,
    Space,
    Statistic,
    Tag,
    Typography,
    message,
    Upload,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { orderApi, productApi, shopApi, uploadApi } from '@/services';
import type { Shop } from '@/interfaces/shop.interface';
import { formatCurrencyVND, summarizeSellerOrders } from '@/utils/seller';
import type { UploadFile, UploadProps } from 'antd';

const { Title, Text } = Typography;
const { TextArea } = Input;

const toSlug = (value: string) =>
    value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');

const getShopStatusTag = (status: number | string) => {
    const normalized = Number(status);
    if (normalized === 1) return <Tag color="green">Dang hoat dong</Tag>;
    if (normalized === 0) return <Tag color="orange">Cho duyet</Tag>;
    if (normalized === 2) return <Tag color="red">Bi tu choi</Tag>;
    if (normalized === 3) return <Tag color="volcano">Tam khoa</Tag>;
    return <Tag>Khong xac dinh</Tag>;
};

const SellerProfilePage = () => {
    const [form] = Form.useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [shop, setShop] = useState<Shop | null>(null);
    const [productsCount, setProductsCount] = useState(0);
    const [totalOrders, setTotalOrders] = useState(0);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [fileList, setFileList] = useState<UploadFile[]>([]);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [shopResp, productsResp, ordersResp] = await Promise.all([
                shopApi.getMyShop(),
                productApi.getMyShopProducts({ page: 1, limit: 1 } as any),
                orderApi.getShopOrders(),
            ]);

            setShop(shopResp);
            setProductsCount(Number(productsResp?.total || 0));

            const summary = summarizeSellerOrders(ordersResp || []);
            setTotalOrders(summary.totalOrders);
            setTotalRevenue(summary.totalRevenue);

            form.setFieldsValue({
                name: shopResp?.name,
                slug: shopResp?.slug,
                description: shopResp?.description,
                address: shopResp?.address,
                tax_code: shopResp?.tax_code,
                extra_note: shopResp?.extra_note,
            });

            if (shopResp?.logo_url) {
                setFileList([
                    {
                        uid: '-1',
                        name: 'logo',
                        status: 'done',
                        url: shopResp.logo_url,
                    },
                ]);
            } else {
                setFileList([]);
            }
        } catch (error: any) {
            message.error(error.message || 'Khong the tai ho so shop');
            setShop(null);
        } finally {
            setIsLoading(false);
        }
    }, [form]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleUpload: UploadProps['onChange'] = ({ fileList: newFileList }) => {
        setFileList(newFileList);
    };

    const shopSince = useMemo(() => {
        if (!shop?.created_at && !shop?.createdAt) return '-';
        const value = shop?.created_at || shop?.createdAt || '';
        return value ? new Date(value).toLocaleDateString('vi-VN') : '-';
    }, [shop]);

    const onSubmit = async () => {
        try {
            const values = await form.validateFields();

            setIsSaving(true);
            
            let logoUrl = shop?.logo_url;
            if (fileList.length > 0) {
                const file = fileList[0];
                if (file.originFileObj) {
                    const res = await uploadApi.uploadImage(file.originFileObj);
                    logoUrl = res.url;
                } else if (file.url) {
                    logoUrl = file.url;
                }
            } else {
                logoUrl = undefined;
            }

            const payload = {
                name: values.name,
                slug: values.slug || toSlug(values.name),
                description: values.description || undefined,
                logo_url: logoUrl,
                address: values.address || undefined,
                tax_code: values.tax_code || undefined,
                extra_note: values.extra_note || undefined,
            };

            await shopApi.updateMyShop(payload);
            message.success('Cap nhat ho so shop thanh cong');
            await fetchData();
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Khong the cap nhat ho so shop');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <Title level={2} className="!m-0 font-black">Ho so Shop</Title>
                    <Text type="secondary">Cap nhat thong tin nhan dien, dia chi va thong tin phap ly cua gian hang</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={fetchData} loading={isLoading}>
                    Tai lai
                </Button>
            </div>

            <Row gutter={[24, 24]}>
                <Col xs={24} lg={8}>
                    <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
                        <div className="flex flex-col items-center text-center gap-3">
                            <Avatar size={92} src={shop?.logo_url} icon={<ShopOutlined />} />
                            <div>
                                <Title level={4} className="!m-0">{shop?.name || '-'}</Title>
                                <Text type="secondary">/{shop?.slug || '-'}</Text>
                            </div>
                            <div>{getShopStatusTag(Number(shop?.status || 0))}</div>
                        </div>

                        <Descriptions column={1} size="small" className="mt-5">
                            <Descriptions.Item label="Ngay tao">{shopSince}</Descriptions.Item>
                            <Descriptions.Item label="So san pham">{productsCount}</Descriptions.Item>
                            <Descriptions.Item label="Tong don hang">{totalOrders}</Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                <Col xs={24} lg={16}>
                    <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
                        <Form form={form} layout="vertical">
                            <Row gutter={16}>
                                <Col xs={24} md={12}>
                                    <Form.Item label="Ten gian hang" name="name" rules={[{ required: true, message: 'Nhap ten gian hang' }]}>
                                        <Input
                                            placeholder="Vi du: Tech World Official"
                                            onBlur={(event) => {
                                                const currentSlug = form.getFieldValue('slug');
                                                if (!currentSlug) {
                                                    form.setFieldValue('slug', toSlug(event.target.value));
                                                }
                                            }}
                                        />
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item
                                        label="Slug"
                                        name="slug"
                                        rules={[
                                            { required: true, message: 'Nhap slug' },
                                            { pattern: /^[a-z0-9-]+$/, message: 'Slug chi gom chu thuong, so va dau -' },
                                        ]}
                                    >
                                        <Input placeholder="tech-world-official" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item label="Dia chi lay hang" name="address" rules={[{ required: true, message: 'Nhap dia chi lay hang' }]}>
                                <TextArea rows={3} placeholder="So nha, duong, phuong/xa..." />
                            </Form.Item>

                            <Form.Item label="Mo ta shop" name="description">
                                <TextArea rows={3} placeholder="Gioi thieu ngan ve shop" />
                            </Form.Item>

                            <Row gutter={16}>
                                <Col xs={24} md={12}>
                                    <Form.Item label="Logo Shop">
                                        <Upload
                                            listType="picture-card"
                                            fileList={fileList}
                                            onChange={handleUpload}
                                            beforeUpload={() => false}
                                            maxCount={1}
                                        >
                                            {fileList.length >= 1 ? null : (
                                                <div>
                                                    <PlusOutlined />
                                                    <div style={{ marginTop: 8 }}>Tai len</div>
                                                </div>
                                            )}
                                        </Upload>
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item label="Ma so thue" name="tax_code">
                                        <Input placeholder="Khong bat buoc" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item label="Thong tin bo sung" name="extra_note">
                                <TextArea rows={2} placeholder="Chinh sach van hanh, thong tin lien he noi bo..." />
                            </Form.Item>

                            <div className="flex justify-end">
                                <Button type="primary" icon={<SaveOutlined />} onClick={onSubmit} loading={isSaving}>
                                    Luu ho so
                                </Button>
                            </div>
                        </Form>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]}>
                <Col xs={24} md={12}>
                    <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
                        <Statistic title="Doanh thu da ghi nhan" value={totalRevenue} formatter={(value) => formatCurrencyVND(Number(value || 0))} />
                        <Text type="secondary" className="text-xs">Tong doanh thu tu don da giao thanh cong</Text>
                    </Card>
                </Col>
                <Col xs={24} md={12}>
                    <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
                        <Space direction="vertical" size={4}>
                            <Text strong><EditOutlined /> Goi y van hanh</Text>
                            <Text type="secondary">Cap nhat mo ta shop ro rang de tang ty le chuyen doi.</Text>
                            <Text type="secondary">Dung logo thuong hieu nhat quan tren shop va mang xa hoi.</Text>
                        </Space>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default SellerProfilePage;
