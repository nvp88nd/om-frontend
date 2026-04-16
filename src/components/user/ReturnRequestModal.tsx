import { Modal, Form, Input, message } from 'antd';
import { useState } from 'react';
import { orderApi } from '@/services';

interface ReturnRequestModalProps {
    visible: boolean;
    onCancel: () => void;
    onSuccess: () => void;
    orderItemId: string;
    productName: string;
}

const ReturnRequestModal = ({
    visible,
    onCancel,
    onSuccess,
    orderItemId,
    productName,
}: ReturnRequestModalProps) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);

            await orderApi.createReturnRequest({
                order_item_id: orderItemId,
                reason: values.reason,
            });

            message.success('Đã gửi yêu cầu trả hàng. Vui lòng chờ xử lý.');
            form.resetFields();
            onSuccess();
        } catch (error: any) {
            if (error?.errorFields) {
                return;
            }
            message.error(error.message || 'Không thể gửi yêu cầu trả hàng');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={`Yêu cầu trả hàng: ${productName}`}
            open={visible}
            onCancel={onCancel}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText="Gửi yêu cầu"
            cancelText="Hủy"
            destroyOnClose
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    name="reason"
                    label="Lý do trả hàng"
                    rules={[{ required: true, message: 'Vui lòng nhập lý do trả hàng!' }]}
                >
                    <Input.TextArea
                        rows={4}
                        placeholder="Mô tả chi tiết tình trạng sản phẩm hoặc lý do muốn trả hàng..."
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default ReturnRequestModal;
