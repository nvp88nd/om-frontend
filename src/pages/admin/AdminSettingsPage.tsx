import {
    BellOutlined,
    SaveOutlined,
    SettingOutlined,
    ToolOutlined,
} from '@ant-design/icons';
import {
    Button,
    Card,
    Col,
    Form,
    InputNumber,
    Row,
    Select,
    Space,
    Switch,
    Typography,
    message,
} from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';

const { Title, Text } = Typography;

type AdminSystemSettings = {
    maintenanceMode: boolean;
    allowSellerRegistration: boolean;
    allowUserRegistration: boolean;
    productReviewSlaHours: number;
    complaintSlaHours: number;
    withdrawalSlaHours: number;
    autoLockTooManyViolations: boolean;
    violationThreshold: number;
    maxBannerCount: number;
    defaultVoucherVisibility: 'PUBLIC' | 'PRIVATE';
    emailAlertsEnabled: boolean;
    lowWalletAlertThreshold: number;
};

const defaultSettings: AdminSystemSettings = {
    maintenanceMode: false,
    allowSellerRegistration: true,
    allowUserRegistration: true,
    productReviewSlaHours: 24,
    complaintSlaHours: 48,
    withdrawalSlaHours: 72,
    autoLockTooManyViolations: true,
    violationThreshold: 5,
    maxBannerCount: 12,
    defaultVoucherVisibility: 'PUBLIC',
    emailAlertsEnabled: true,
    lowWalletAlertThreshold: 100000,
};

const STORAGE_KEY = 'admin-system-settings-v1';

const AdminSettingsPage = () => {
    const [form] = Form.useForm<AdminSystemSettings>();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const loadSettings = useCallback(() => {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            form.setFieldsValue(defaultSettings);
            return;
        }

        try {
            const parsed = JSON.parse(raw) as Partial<AdminSystemSettings>;
            form.setFieldsValue({ ...defaultSettings, ...parsed });
        } catch {
            form.setFieldsValue(defaultSettings);
        }
    }, [form]);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    const reviewTotalHours = useMemo(() => {
        const values = form.getFieldsValue();
        return Number(values.productReviewSlaHours || 0) + Number(values.complaintSlaHours || 0) + Number(values.withdrawalSlaHours || 0);
    }, [form]);

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setIsSubmitting(true);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
            message.success('Da luu cau hinh he thong');
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Khong the luu cau hinh');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetDefaults = () => {
        form.setFieldsValue(defaultSettings);
        message.info('Da khoi phuc gia tri mac dinh tren form');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <Title level={2} className="!m-0 font-black">Cai dat he thong</Title>
                    <Text type="secondary">Quan ly thong so van hanh cua admin panel va luong moderation</Text>
                </div>
                <Space>
                    <Button onClick={handleResetDefaults}>Mac dinh</Button>
                    <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={isSubmitting}>Luu cau hinh</Button>
                </Space>
            </div>

            <Form form={form} layout="vertical" initialValues={defaultSettings}>
                <Row gutter={[24, 24]}>
                    <Col xs={24} xl={12}>
                        <Card title={<Space><ToolOutlined /> Van hanh he thong</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="maintenanceMode" label="Che do bao tri" valuePropName="checked">
                                <Switch checkedChildren="Bat" unCheckedChildren="Tat" />
                            </Form.Item>

                            <Form.Item name="allowUserRegistration" label="Cho phep dang ky tai khoan nguoi mua" valuePropName="checked">
                                <Switch checkedChildren="Cho phep" unCheckedChildren="Tam dung" />
                            </Form.Item>

                            <Form.Item name="allowSellerRegistration" label="Cho phep dang ky gian hang moi" valuePropName="checked">
                                <Switch checkedChildren="Cho phep" unCheckedChildren="Tam dung" />
                            </Form.Item>

                            <Form.Item name="autoLockTooManyViolations" label="Tu dong khoa shop vi pham nhieu lan" valuePropName="checked">
                                <Switch checkedChildren="Bat" unCheckedChildren="Tat" />
                            </Form.Item>

                            <Form.Item
                                noStyle
                                shouldUpdate={(prev, current) => prev.autoLockTooManyViolations !== current.autoLockTooManyViolations}
                            >
                                {({ getFieldValue }) =>
                                    getFieldValue('autoLockTooManyViolations') ? (
                                        <Form.Item
                                            name="violationThreshold"
                                            label="Nguong vi pham de khoa shop"
                                            rules={[{ required: true, message: 'Nhap nguong vi pham' }]}
                                        >
                                            <InputNumber min={1} max={100} className="w-full" />
                                        </Form.Item>
                                    ) : null
                                }
                            </Form.Item>
                        </Card>
                    </Col>

                    <Col xs={24} xl={12}>
                        <Card title={<Space><SettingOutlined /> SLA xu ly</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="productReviewSlaHours" label="SLA kiem duyet san pham (gio)" rules={[{ required: true, message: 'Nhap SLA' }]}>
                                <InputNumber min={1} max={720} className="w-full" />
                            </Form.Item>

                            <Form.Item name="complaintSlaHours" label="SLA xu ly khieu nai (gio)" rules={[{ required: true, message: 'Nhap SLA' }]}>
                                <InputNumber min={1} max={720} className="w-full" />
                            </Form.Item>

                            <Form.Item name="withdrawalSlaHours" label="SLA phe duyet rut tien (gio)" rules={[{ required: true, message: 'Nhap SLA' }]}>
                                <InputNumber min={1} max={720} className="w-full" />
                            </Form.Item>

                            <Text type="secondary" className="text-xs block">
                                Tong SLA quan tri hien tai: {reviewTotalHours} gio
                            </Text>
                        </Card>
                    </Col>
                </Row>

                <Row gutter={[24, 24]}>
                    <Col xs={24} xl={12}>
                        <Card title={<Space><BellOutlined /> Canh bao va thong bao</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="emailAlertsEnabled" label="Bat email canh bao he thong" valuePropName="checked">
                                <Switch checkedChildren="Bat" unCheckedChildren="Tat" />
                            </Form.Item>

                            <Form.Item name="lowWalletAlertThreshold" label="Nguong canh bao vi shop thap (VND)" rules={[{ required: true, message: 'Nhap nguong canh bao' }]}>
                                <InputNumber min={0} className="w-full" />
                            </Form.Item>
                        </Card>
                    </Col>

                    <Col xs={24} xl={12}>
                        <Card title={<Space><SettingOutlined /> Noi dung va khuyen mai</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="maxBannerCount" label="So luong banner toi da" rules={[{ required: true, message: 'Nhap gioi han banner' }]}>
                                <InputNumber min={1} max={100} className="w-full" />
                            </Form.Item>

                            <Form.Item name="defaultVoucherVisibility" label="Che do hien thi voucher mac dinh" rules={[{ required: true, message: 'Chon che do hien thi' }]}>
                                <Select
                                    options={[
                                        { value: 'PUBLIC', label: 'Cong khai' },
                                        { value: 'PRIVATE', label: 'Noi bo / rieng tu' },
                                    ]}
                                />
                            </Form.Item>
                        </Card>
                    </Col>
                </Row>
            </Form>
        </div>
    );
};

export default AdminSettingsPage;
