import { Modal, Form, Rate, Input, message } from 'antd';
import { useState } from 'react';
import { reviewApi } from '@/services/reviewApi';

interface ReviewModalProps {
  visible: boolean;
  onCancel: () => void;
  onSuccess: () => void;
  productId: string;
  productName: string;
}

const ReviewModal = ({ visible, onCancel, onSuccess, productId, productName }: ReviewModalProps) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      
      await reviewApi.createReview({
        product_id: productId,
        rating: values.rating,
        comment: values.comment
      });
      
      message.success('Đã gửi đánh giá của bạn. Cảm ơn bạn!');
      form.resetFields();
      onSuccess();
    } catch (error: any) {
      console.error('Review failed:', error);
      message.error(error.response?.data?.message || 'Không thể gửi đánh giá. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Đánh giá sản phẩm"
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      confirmLoading={loading}
      okText="Gửi đánh giá"
      cancelText="Hủy"
      destroyOnClose
    >
      <div className="mb-4">
        <p className="font-medium text-slate-700">Sản phẩm: {productName}</p>
      </div>
      
      <Form form={form} layout="vertical">
        <Form.Item
          name="rating"
          label="Chất lượng sản phẩm"
          rules={[{ required: true, message: 'Vui lòng chọn mức đánh giá!' }]}
          initialValue={5}
        >
          <Rate />
        </Form.Item>
        
        <Form.Item
          name="comment"
          label="Nhận xét"
          rules={[{ required: true, message: 'Vui lòng nhập nhận xét!' }]}
        >
          <Input.TextArea 
            rows={4} 
            placeholder="Hãy chia sẻ cảm nhận của bạn về sản phẩm này nhé..." 
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default ReviewModal;
