import {
    BellOutlined,
    ClockCircleOutlined,
    SaveOutlined,
    SettingOutlined,
    ShopOutlined,
} from '@ant-design/icons';
import {
    Button,
    Card,
    Col,
    Form,
    Input,
    InputNumber,
    Row,
    Select,
    Space,
    Switch,
    TimePicker,
    Typography,
    message,
} from 'antd';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { shopApi } from '@/services';

const { Title, Text } = Typography;

type SellerSettings = {
    autoConfirmOrders: boolean;
    autoConfirmHours: number;
    allowWeekendShipping: boolean;
    handlingTimeHours: number;
    shippingProvider: 'GHN' | 'GHTK' | 'VNPOST';
    returnWindowDays: number;
    supportPhone?: string;
    supportEmail?: string;
    supportStart: string;
    supportEnd: string;
    emailNewOrder: boolean;
    emailLowStock: boolean;
    lowStockThreshold: number;
    vacationMode: boolean;
    vacationMessage?: string;
};

const defaultSettings: SellerSettings = {
    autoConfirmOrders: false,
    autoConfirmHours: 12,
    allowWeekendShipping: true,
    handlingTimeHours: 24,
    shippingProvider: 'GHN',
    returnWindowDays: 7,
    supportPhone: '',
    supportEmail: '',
    supportStart: '08:00',
    supportEnd: '20:00',
    emailNewOrder: true,
    emailLowStock: true,
    lowStockThreshold: 5,
    vacationMode: false,
    vacationMessage: '',
};

const SellerSettingsPage = () => {
    const [form] = Form.useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [storageKey, setStorageKey] = useState('seller-settings-default');

    const supportStart = Form.useWatch('supportStart', form);
    const supportEnd = Form.useWatch('supportEnd', form);

    const fetchShopAndSettings = useCallback(async () => {
        setIsLoading(true);
        try {
            const shop = await shopApi.getMyShop();
            const key = `seller-settings-${shop.id}`;
            setStorageKey(key);

            const raw = localStorage.getItem(key);
            const settings: SellerSettings = raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;

            form.setFieldsValue({
                ...settings,
                supportStart: dayjs(settings.supportStart, 'HH:mm'),
                supportEnd: dayjs(settings.supportEnd, 'HH:mm'),
            });
        } catch (error: any) {
            message.error(error.message || 'Không thể tải thiết lập shop');
        } finally {
            setIsLoading(false);
        }
    }, [form]);

    useEffect(() => {
        fetchShopAndSettings();
    }, [fetchShopAndSettings]);

    const supportDurationHours = useMemo(() => {
        if (!dayjs.isDayjs(supportStart) || !dayjs.isDayjs(supportEnd)) return 0;
        const diff = supportEnd.diff(supportStart, 'hour', true);
        return diff > 0 ? diff : 0;
    }, [supportStart, supportEnd]);

    const onSave = async () => {
        try {
            const values = await form.validateFields();
            const payload: SellerSettings = {
                ...values,
                supportStart: values.supportStart.format('HH:mm'),
                supportEnd: values.supportEnd.format('HH:mm'),
            };

            if (!dayjs(payload.supportEnd, 'HH:mm').isAfter(dayjs(payload.supportStart, 'HH:mm'))) {
                message.warning('Khung giờ hỗ trợ phải kết thúc sau giờ bắt đầu');
                return;
            }

            setIsSaving(true);
            localStorage.setItem(storageKey, JSON.stringify(payload));
            message.success('Đã lưu thiết lập vận hành shop');
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Không thể lưu thiết lập');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <Title level={2} className="!m-0 font-black">Thiết lập Shop</Title>
                    <Text type="secondary">Cấu hình vận hành đơn hàng, thông báo và khung giờ hỗ trợ khách hàng</Text>
                </div>
                <Button type="primary" icon={<SaveOutlined />} onClick={onSave} loading={isSaving}>
                    Lưu thiết lập
                </Button>
            </div>

            <Form form={form} layout="vertical" disabled={isLoading}>
                <Row gutter={[24, 24]}>
                    <Col xs={24} xl={12}>
                        <Card title={<Space><ShopOutlined /> Vận hành đơn hàng</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item label="Tự động xác nhận đơn" name="autoConfirmOrders" valuePropName="checked">
                                <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
                            </Form.Item>

                            <Form.Item
                                noStyle
                                shouldUpdate={(prev, current) => prev.autoConfirmOrders !== current.autoConfirmOrders}
                            >
                                {({ getFieldValue }) =>
                                    getFieldValue('autoConfirmOrders') ? (
                                        <Form.Item
                                            label="Số giờ tự động xác nhận"
                                            name="autoConfirmHours"
                                            rules={[{ required: true, message: 'Nhập số giờ' }]}
                                        >
                                            <InputNumber min={1} max={72} className="w-full" />
                                        </Form.Item>
                                    ) : null
                                }
                            </Form.Item>

                            <Form.Item label="Thời gian xử lý tối đa (giờ)" name="handlingTimeHours" rules={[{ required: true, message: 'Nhập thời gian xử lý' }]}>
                                <InputNumber min={1} max={168} className="w-full" />
                            </Form.Item>

                            <Form.Item label="Đơn vị vận chuyển mặc định" name="shippingProvider" rules={[{ required: true, message: 'Chọn đơn vị vận chuyển' }]}>
                                <Select
                                    options={[
                                        { value: 'GHN', label: 'Giao Hàng Nhanh (GHN)' },
                                        { value: 'GHTK', label: 'Giao Hàng Tiết Kiệm (GHTK)' },
                                        { value: 'VNPOST', label: 'VNPost' },
                                    ]}
                                />
                            </Form.Item>

                            <Form.Item label="Cho phép giao thứ 7/CN" name="allowWeekendShipping" valuePropName="checked">
                                <Switch checkedChildren="Có" unCheckedChildren="Không" />
                            </Form.Item>

                            <Form.Item label="Hạn đổi trả (ngày)" name="returnWindowDays" rules={[{ required: true, message: 'Nhập số ngày đổi trả' }]}>
                                <InputNumber min={1} max={30} className="w-full" />
                            </Form.Item>
                        </Card>
                    </Col>

                    <Col xs={24} xl={12}>
                        <Card title={<Space><BellOutlined /> Hỗ trợ và thông báo</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item label="Số điện thoại hỗ trợ" name="supportPhone">
                                <Input placeholder="VD: 0901234567" />
                            </Form.Item>

                            <Form.Item label="Email hỗ trợ" name="supportEmail" rules={[{ type: 'email', message: 'Email không hợp lệ' }]}>
                                <Input placeholder="support@shop.com" />
                            </Form.Item>

                            <Row gutter={12}>
                                <Col span={12}>
                                    <Form.Item label="Giờ bắt đầu" name="supportStart" rules={[{ required: true, message: 'Chọn giờ' }]}>
                                        <TimePicker format="HH:mm" className="w-full" minuteStep={15} />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="Giờ kết thúc" name="supportEnd" rules={[{ required: true, message: 'Chọn giờ' }]}>
                                        <TimePicker format="HH:mm" className="w-full" minuteStep={15} />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Text type="secondary" className="text-xs block mb-4">
                                <ClockCircleOutlined /> Tổng thời gian hỗ trợ mỗi ngày: {supportDurationHours.toFixed(1)} giờ
                            </Text>

                            <Form.Item label="Email khi có đơn mới" name="emailNewOrder" valuePropName="checked">
                                <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
                            </Form.Item>

                            <Form.Item label="Email cảnh báo tồn kho thấp" name="emailLowStock" valuePropName="checked">
                                <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
                            </Form.Item>

                            <Form.Item label="Ngưỡng cảnh báo tồn kho" name="lowStockThreshold" rules={[{ required: true, message: 'Nhập ngưỡng tồn kho' }]}>
                                <InputNumber min={1} max={1000} className="w-full" />
                            </Form.Item>
                        </Card>
                    </Col>
                </Row>

                <Card title={<Space><SettingOutlined /> Chế độ nghỉ phép</Space>} className="rounded-2xl border-none shadow-sm">
                    <Form.Item label="Tạm đóng shop" name="vacationMode" valuePropName="checked">
                        <Switch checkedChildren="Đang bật" unCheckedChildren="Đang tắt" />
                    </Form.Item>

                    <Form.Item
                        noStyle
                        shouldUpdate={(prev, current) => prev.vacationMode !== current.vacationMode}
                    >
                        {({ getFieldValue }) =>
                            getFieldValue('vacationMode') ? (
                                <Form.Item
                                    label="Thông báo cho khách hàng"
                                    name="vacationMessage"
                                    rules={[{ required: true, message: 'Nhập thông báo nghỉ phép' }]}
                                >
                                    <Input.TextArea rows={3} placeholder="Shop tạm nghỉ đến 20/04, đơn hàng sẽ được xử lý sau khi quay lại." />
                                </Form.Item>
                            ) : null
                        }
                    </Form.Item>
                </Card>
            </Form>
        </div>
    );
};

export default SellerSettingsPage;
