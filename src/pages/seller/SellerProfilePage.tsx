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
    if (normalized === 1) return <Tag color="green">Đang hoạt động</Tag>;
    if (normalized === 0) return <Tag color="orange">Chờ duyệt</Tag>;
    if (normalized === 2) return <Tag color="red">Bị từ chối</Tag>;
    if (normalized === 3) return <Tag color="volcano">Tạm khóa</Tag>;
    return <Tag>Không xác định</Tag>;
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
            message.error(error.message || 'Không thể tải hồ sơ shop');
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
            message.success('Cập nhật hồ sơ shop thành công');
            await fetchData();
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Không thể cập nhật hồ sơ shop');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <Title level={2} className="!m-0 font-black">Hồ sơ Shop</Title>
                    <Text type="secondary">Cập nhật thông tin nhận diện, địa chỉ và thông tin pháp lý của gian hàng</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={fetchData} loading={isLoading}>
                    Tải lại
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
                            <Descriptions.Item label="Ngày tạo">{shopSince}</Descriptions.Item>
                            <Descriptions.Item label="Số sản phẩm">{productsCount}</Descriptions.Item>
                            <Descriptions.Item label="Tổng đơn hàng">{totalOrders}</Descriptions.Item>
                        </Descriptions>
                    </Card>
                </Col>

                <Col xs={24} lg={16}>
                    <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
                        <Form form={form} layout="vertical">
                            <Row gutter={16}>
                                <Col xs={24} md={12}>
                                    <Form.Item label="Tên gian hàng" name="name" rules={[{ required: true, message: 'Nhập tên gian hàng' }]}>
                                        <Input
                                            placeholder="Ví dụ: Tech World Official"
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
                                            { required: true, message: 'Nhập slug' },
                                            { pattern: /^[a-z0-9-]+$/, message: 'Slug chỉ gồm chữ thường, số và dấu -' },
                                        ]}
                                    >
                                        <Input placeholder="tech-world-official" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item label="Địa chỉ lấy hàng" name="address" rules={[{ required: true, message: 'Nhập địa chỉ lấy hàng' }]}>
                                <TextArea rows={3} placeholder="Số nhà, đường, phường/xã..." />
                            </Form.Item>

                            <Form.Item label="Mô tả shop" name="description">
                                <TextArea rows={3} placeholder="Giới thiệu ngắn về shop" />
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
                                                    <div style={{ marginTop: 8 }}>Tải lên</div>
                                                </div>
                                            )}
                                        </Upload>
                                    </Form.Item>
                                </Col>
                                <Col xs={24} md={12}>
                                    <Form.Item label="Mã số thuế" name="tax_code">
                                        <Input placeholder="Không bắt buộc" />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Form.Item label="Thông tin bổ sung" name="extra_note">
                                <TextArea rows={2} placeholder="Chính sách vận hành, thông tin liên hệ nội bộ..." />
                            </Form.Item>

                            <div className="flex justify-end">
                                <Button type="primary" icon={<SaveOutlined />} onClick={onSubmit} loading={isSaving}>
                                    Lưu hồ sơ
                                </Button>
                            </div>
                        </Form>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]}>
                <Col xs={24} md={12}>
                    <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
                        <Statistic title="Doanh thu đã ghi nhận" value={totalRevenue} formatter={(value) => formatCurrencyVND(Number(value || 0))} />
                        <Text type="secondary" className="text-xs">Tổng doanh thu từ đơn đã giao thành công</Text>
                    </Card>
                </Col>
                <Col xs={24} md={12}>
                    <Card className="rounded-2xl border-none shadow-sm" loading={isLoading}>
                        <Space direction="vertical" size={4}>
                            <Text strong><EditOutlined /> Gợi ý vận hành</Text>
                            <Text type="secondary">Cập nhật mô tả shop rõ ràng để tăng tỷ lệ chuyển đổi.</Text>
                            <Text type="secondary">Dùng logo thương hiệu nhất quán trên shop và mạng xã hội.</Text>
                        </Space>
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default SellerProfilePage;
