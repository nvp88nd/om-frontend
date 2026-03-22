import { Card, Typography, Row, Col, Button, Image, Rate, Space, Empty, message } from 'antd';
import { ShoppingCartOutlined, DeleteOutlined, HeartFilled } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const WishlistPage = () => {
  const navigate = useNavigate();

  const mockWishlist = [
    {
      id: '1',
      name: 'iPhone 15 Pro Max 256GB - Titan Tự Nhiên',
      image: 'https://via.placeholder.com/200',
      price: 29990000,
      rating: 5,
      reviews: 128,
    },
    {
      id: '2',
      name: 'Bàn phím cơ không dây NuPhy Air75 V2',
      image: 'https://via.placeholder.com/200',
      price: 2850000,
      rating: 4.5,
      reviews: 45,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Title level={3} className="!m-0 font-black">Sản phẩm yêu thích</Title>
        <Text type="secondary">{mockWishlist.length} sản phẩm đã lưu</Text>
      </div>

      {mockWishlist.length > 0 ? (
        <Row gutter={[16, 16]}>
          {mockWishlist.map((item) => (
            <Col key={item.id} xs={24} sm={12} lg={8} xl={6}>
              <Card 
                hoverable 
                className="rounded-2xl border-none shadow-sm overflow-hidden group"
                cover={
                  <div className="relative overflow-hidden aspect-square">
                    <Image 
                      src={item.image} 
                      preview={false} 
                      className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
                      onClick={() => navigate(`/products/${item.id}`)}
                    />
                    <Button 
                      type="text" 
                      icon={<DeleteOutlined className="text-red-500" />} 
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white rounded-full shadow-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        message.success('Đã xóa khỏi danh sách yêu thích');
                      }}
                    />
                  </div>
                }
              >
                <div className="space-y-2">
                  <Text 
                    strong 
                    className="line-clamp-2 h-10 hover:text-primary cursor-pointer"
                    onClick={() => navigate(`/products/${item.id}`)}
                  >
                    {item.name}
                  </Text>
                  <div className="flex items-center gap-2">
                    <Rate disabled defaultValue={item.rating} className="text-[10px]" />
                    <Text type="secondary" className="text-[10px]">({item.reviews})</Text>
                  </div>
                  <Text strong className="text-primary text-lg block">
                    {item.price.toLocaleString('vi-VN')} đ
                  </Text>
                  <Button 
                    type="primary" 
                    icon={<ShoppingCartOutlined />} 
                    block 
                    className="rounded-xl font-bold mt-2"
                    onClick={() => message.success('Đã thêm vào giỏ hàng')}
                  >
                    Thêm vào giỏ
                  </Button>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Card className="rounded-2xl border-none shadow-sm py-20">
          <Empty description="Chưa có sản phẩm yêu thích nào" />
        </Card>
      )}
    </div>
  );
};

export default WishlistPage;
