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
            message.success('Đã lưu cấu hình hệ thống');
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Không thể lưu cấu hình');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetDefaults = () => {
        form.setFieldsValue(defaultSettings);
        message.info('Đã khôi phục giá trị mặc định trên form');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <Title level={2} className="!m-0 font-black">Cài đặt hệ thống</Title>
                    <Text type="secondary">Quản lý thông số vận hành của admin panel và luồng moderation</Text>
                </div>
                <Space>
                    <Button onClick={handleResetDefaults}>Mặc định</Button>
                    <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={isSubmitting}>Lưu cấu hình</Button>
                </Space>
            </div>

            <Form form={form} layout="vertical" initialValues={defaultSettings}>
                <Row gutter={[24, 24]}>
                    <Col xs={24} xl={12}>
                        <Card title={<Space><ToolOutlined /> Vận hành hệ thống</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="maintenanceMode" label="Chế độ bảo trì" valuePropName="checked">
                                <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
                            </Form.Item>

                            <Form.Item name="allowUserRegistration" label="Cho phép đăng ký tài khoản người mua" valuePropName="checked">
                                <Switch checkedChildren="Cho phép" unCheckedChildren="Tạm dừng" />
                            </Form.Item>

                            <Form.Item name="allowSellerRegistration" label="Cho phép đăng ký gian hàng mới" valuePropName="checked">
                                <Switch checkedChildren="Cho phép" unCheckedChildren="Tạm dừng" />
                            </Form.Item>

                            <Form.Item name="autoLockTooManyViolations" label="Tự động khóa shop vi phạm nhiều lần" valuePropName="checked">
                                <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
                            </Form.Item>

                            <Form.Item
                                noStyle
                                shouldUpdate={(prev, current) => prev.autoLockTooManyViolations !== current.autoLockTooManyViolations}
                            >
                                {({ getFieldValue }) =>
                                    getFieldValue('autoLockTooManyViolations') ? (
                                        <Form.Item
                                            name="violationThreshold"
                                            label="Ngưỡng vi phạm để khóa shop"
                                            rules={[{ required: true, message: 'Nhập ngưỡng vi phạm' }]}
                                        >
                                            <InputNumber min={1} max={100} className="w-full" />
                                        </Form.Item>
                                    ) : null
                                }
                            </Form.Item>
                        </Card>
                    </Col>

                    <Col xs={24} xl={12}>
                        <Card title={<Space><SettingOutlined /> SLA xử lý</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="productReviewSlaHours" label="SLA kiểm duyệt sản phẩm (giờ)" rules={[{ required: true, message: 'Nhập SLA' }]}>
                                <InputNumber min={1} max={720} className="w-full" />
                            </Form.Item>

                            <Form.Item name="complaintSlaHours" label="SLA xử lý khiếu nại (giờ)" rules={[{ required: true, message: 'Nhập SLA' }]}>
                                <InputNumber min={1} max={720} className="w-full" />
                            </Form.Item>

                            <Form.Item name="withdrawalSlaHours" label="SLA phê duyệt rút tiền (giờ)" rules={[{ required: true, message: 'Nhập SLA' }]}>
                                <InputNumber min={1} max={720} className="w-full" />
                            </Form.Item>

                            <Text type="secondary" className="text-xs block">
                                Tổng SLA quản trị hiện tại: {reviewTotalHours} giờ
                            </Text>
                        </Card>
                    </Col>
                </Row>

                <Row gutter={[24, 24]}>
                    <Col xs={24} xl={12}>
                        <Card title={<Space><BellOutlined /> Cảnh báo và thông báo</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="emailAlertsEnabled" label="Bật email cảnh báo hệ thống" valuePropName="checked">
                                <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
                            </Form.Item>

                            <Form.Item name="lowWalletAlertThreshold" label="Ngưỡng cảnh báo ví shop thấp (VND)" rules={[{ required: true, message: 'Nhập ngưỡng cảnh báo' }]}>
                                <InputNumber min={0} className="w-full" />
                            </Form.Item>
                        </Card>
                    </Col>

                    <Col xs={24} xl={12}>
                        <Card title={<Space><SettingOutlined /> Nội dung và khuyến mãi</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item name="maxBannerCount" label="Số lượng banner tối đa" rules={[{ required: true, message: 'Nhập giới hạn banner' }]}>
                                <InputNumber min={1} max={100} className="w-full" />
                            </Form.Item>

                            <Form.Item name="defaultVoucherVisibility" label="Chế độ hiển thị voucher mặc định" rules={[{ required: true, message: 'Chọn chế độ hiển thị' }]}>
                                <Select
                                    options={[
                                        { value: 'PUBLIC', label: 'Công khai' },
                                        { value: 'PRIVATE', label: 'Nội bộ / riêng tư' },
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
