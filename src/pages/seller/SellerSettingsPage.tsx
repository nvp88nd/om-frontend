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
            message.error(error.message || 'Khong the tai thiet lap shop');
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
                message.warning('Khung gio ho tro phai ket thuc sau gio bat dau');
                return;
            }

            setIsSaving(true);
            localStorage.setItem(storageKey, JSON.stringify(payload));
            message.success('Da luu thiet lap van hanh shop');
        } catch (error: any) {
            if (Array.isArray(error?.errorFields)) return;
            message.error(error.message || 'Khong the luu thiet lap');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <Title level={2} className="!m-0 font-black">Thiet lap Shop</Title>
                    <Text type="secondary">Cau hinh van hanh don hang, thong bao va khung gio ho tro khach hang</Text>
                </div>
                <Button type="primary" icon={<SaveOutlined />} onClick={onSave} loading={isSaving}>
                    Luu thiet lap
                </Button>
            </div>

            <Form form={form} layout="vertical" disabled={isLoading}>
                <Row gutter={[24, 24]}>
                    <Col xs={24} xl={12}>
                        <Card title={<Space><ShopOutlined /> Van hanh don hang</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item label="Tu dong xac nhan don" name="autoConfirmOrders" valuePropName="checked">
                                <Switch checkedChildren="Bat" unCheckedChildren="Tat" />
                            </Form.Item>

                            <Form.Item
                                noStyle
                                shouldUpdate={(prev, current) => prev.autoConfirmOrders !== current.autoConfirmOrders}
                            >
                                {({ getFieldValue }) =>
                                    getFieldValue('autoConfirmOrders') ? (
                                        <Form.Item
                                            label="So gio tu dong xac nhan"
                                            name="autoConfirmHours"
                                            rules={[{ required: true, message: 'Nhap so gio' }]}
                                        >
                                            <InputNumber min={1} max={72} className="w-full" />
                                        </Form.Item>
                                    ) : null
                                }
                            </Form.Item>

                            <Form.Item label="Thoi gian xu ly toi da (gio)" name="handlingTimeHours" rules={[{ required: true, message: 'Nhap thoi gian xu ly' }]}>
                                <InputNumber min={1} max={168} className="w-full" />
                            </Form.Item>

                            <Form.Item label="Don vi van chuyen mac dinh" name="shippingProvider" rules={[{ required: true, message: 'Chon don vi van chuyen' }]}>
                                <Select
                                    options={[
                                        { value: 'GHN', label: 'Giao Hang Nhanh (GHN)' },
                                        { value: 'GHTK', label: 'Giao Hang Tiet Kiem (GHTK)' },
                                        { value: 'VNPOST', label: 'VNPost' },
                                    ]}
                                />
                            </Form.Item>

                            <Form.Item label="Cho phep giao thu 7/CN" name="allowWeekendShipping" valuePropName="checked">
                                <Switch checkedChildren="Co" unCheckedChildren="Khong" />
                            </Form.Item>

                            <Form.Item label="Han doi tra (ngay)" name="returnWindowDays" rules={[{ required: true, message: 'Nhap so ngay doi tra' }]}>
                                <InputNumber min={1} max={30} className="w-full" />
                            </Form.Item>
                        </Card>
                    </Col>

                    <Col xs={24} xl={12}>
                        <Card title={<Space><BellOutlined /> Ho tro va thong bao</Space>} className="rounded-2xl border-none shadow-sm">
                            <Form.Item label="So dien thoai ho tro" name="supportPhone">
                                <Input placeholder="VD: 0901234567" />
                            </Form.Item>

                            <Form.Item label="Email ho tro" name="supportEmail" rules={[{ type: 'email', message: 'Email khong hop le' }]}>
                                <Input placeholder="support@shop.com" />
                            </Form.Item>

                            <Row gutter={12}>
                                <Col span={12}>
                                    <Form.Item label="Gio bat dau" name="supportStart" rules={[{ required: true, message: 'Chon gio' }]}>
                                        <TimePicker format="HH:mm" className="w-full" minuteStep={15} />
                                    </Form.Item>
                                </Col>
                                <Col span={12}>
                                    <Form.Item label="Gio ket thuc" name="supportEnd" rules={[{ required: true, message: 'Chon gio' }]}>
                                        <TimePicker format="HH:mm" className="w-full" minuteStep={15} />
                                    </Form.Item>
                                </Col>
                            </Row>

                            <Text type="secondary" className="text-xs block mb-4">
                                <ClockCircleOutlined /> Tong thoi gian ho tro moi ngay: {supportDurationHours.toFixed(1)} gio
                            </Text>

                            <Form.Item label="Email khi co don moi" name="emailNewOrder" valuePropName="checked">
                                <Switch checkedChildren="Bat" unCheckedChildren="Tat" />
                            </Form.Item>

                            <Form.Item label="Email canh bao ton kho thap" name="emailLowStock" valuePropName="checked">
                                <Switch checkedChildren="Bat" unCheckedChildren="Tat" />
                            </Form.Item>

                            <Form.Item label="Nguong canh bao ton kho" name="lowStockThreshold" rules={[{ required: true, message: 'Nhap nguong ton kho' }]}>
                                <InputNumber min={1} max={1000} className="w-full" />
                            </Form.Item>
                        </Card>
                    </Col>
                </Row>

                <Card title={<Space><SettingOutlined /> Che do nghi phep</Space>} className="rounded-2xl border-none shadow-sm">
                    <Form.Item label="Tam dong shop" name="vacationMode" valuePropName="checked">
                        <Switch checkedChildren="Dang bat" unCheckedChildren="Dang tat" />
                    </Form.Item>

                    <Form.Item
                        noStyle
                        shouldUpdate={(prev, current) => prev.vacationMode !== current.vacationMode}
                    >
                        {({ getFieldValue }) =>
                            getFieldValue('vacationMode') ? (
                                <Form.Item
                                    label="Thong bao cho khach hang"
                                    name="vacationMessage"
                                    rules={[{ required: true, message: 'Nhap thong bao nghi phep' }]}
                                >
                                    <Input.TextArea rows={3} placeholder="Shop tam nghi den 20/04, don hang se duoc xu ly sau khi quay lai." />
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
