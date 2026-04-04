import { Modal, Form, Input, Select, message } from 'antd';
import { useState } from 'react';
import { complaintViolationApi } from '@/services/complaintViolationApi';

interface ComplaintModalProps {
  visible: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  targetId: string;
  targetType: 'product' | 'shop' | 'user' | 'review' | 'order';
  title?: string;
}

const ComplaintModal = ({ visible, onCancel, onSuccess, targetId, targetType, title }: ComplaintModalProps) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      // Backend expects 'product', 'shop', 'user', 'review'
      // If targetType is 'order', we'll use 'shop' as the target_type and targetId as the target_id
      // (Simplified for prototype)
      
      await complaintViolationApi.createComplaint({
        target_type: targetType,
        target_id: targetId,
        reason: values.reason
      });
      
      message.success('Đã gửi khiếu nại của bạn. Chúng tôi sẽ xử lý sớm nhất có thể!');
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      console.error('Complaint failed:', error);
      message.error(error.response?.data?.message || 'Không thể gửi khiếu nại. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={title || "Gửi khiếu nại"}
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      confirmLoading={loading}
      okText="Gửi khiếu nại"
      cancelText="Hủy"
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="reason"
          label="Lý do khiếu nại"
          rules={[{ required: true, message: 'Vui lòng nhập lý do khiếu nại!' }]}
        >
          <Input.TextArea 
            rows={4} 
            placeholder="Mô tả chi tiết vấn đề bạn đang gặp phải..." 
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ComplaintModal;
