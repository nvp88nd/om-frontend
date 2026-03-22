import { Card, Row, Col, Typography, Breadcrumb, Space } from 'antd';
import { AppstoreOutlined, RightOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';

const { Title, Text } = Typography;

const CategoryPage = () => {
  const navigate = useNavigate();

  const categories = [
    { id: '1', name: 'Điện tử', icon: '📱', image: 'https://via.placeholder.com/150', sub: ['Điện thoại', 'Laptop', 'Máy tính bảng'] },
    { id: '2', name: 'Thời trang', icon: '👕', image: 'https://via.placeholder.com/150', sub: ['Nam', 'Nữ', 'Phụ kiện'] },
    { id: '3', name: 'Gia dụng', icon: '🏠', image: 'https://via.placeholder.com/150', sub: ['Bếp', 'Phòng khách', 'Trang trí'] },
    { id: '4', name: 'Sức khỏe', icon: '💊', image: 'https://via.placeholder.com/150', sub: ['Thực phẩm chức năng', 'Thiết bị y tế'] },
    { id: '5', name: 'Sách', icon: '📚', image: 'https://via.placeholder.com/150', sub: ['Kinh tế', 'Văn học', 'Kỹ năng sống'] },
    { id: '6', name: 'Thể thao', icon: '⚽', image: 'https://via.placeholder.com/150', sub: ['Dụng cụ tập gym', 'Quần áo tập'] },
    { id: '7', name: 'Làm đẹp', icon: '💄', image: 'https://via.placeholder.com/150', sub: ['Chăm sóc da', 'Trang điểm'] },
    { id: '8', name: 'Mẹ & Bé', icon: '👶', image: 'https://via.placeholder.com/150', sub: ['Tã bỉm', 'Sữa bột'] },
  ];

  return (
    <div className="space-y-8 pb-10">
      <Breadcrumb
        items={[
          { title: <Link to="/">Trang chủ</Link> },
          { title: 'Tất cả danh mục' },
        ]}
      />

      <div>
        <Title level={2} className="!m-0 font-black flex items-center gap-3">
          <AppstoreOutlined className="text-primary" /> Tất cả danh mục
        </Title>
        <Text type="secondary">Khám phá hàng ngàn sản phẩm theo từng ngành hàng</Text>
      </div>

      <Row gutter={[24, 24]}>
        {categories.map((cat) => (
          <Col key={cat.id} xs={24} sm={12} lg={8} xl={6}>
            <Card 
              hoverable 
              className="rounded-2xl border-none shadow-sm overflow-hidden group h-full"
              onClick={() => navigate(`/categories/${cat.id}`)}
              bodyStyle={{ padding: 0 }}
            >
              <div className="flex flex-col h-full">
                <div className="aspect-[16/9] overflow-hidden relative">
                  <img 
                    src={cat.image} 
                    alt={cat.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <span className="text-4xl">{cat.icon}</span>
                  </div>
                </div>
                
                <div className="p-5 flex-1">
                  <div className="flex justify-between items-center mb-3">
                    <Title level={4} className="!m-0 group-hover:text-primary transition-colors">{cat.name}</Title>
                    <RightOutlined className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {cat.sub.map((s, idx) => (
                      <Tag key={idx} className="bg-slate-50 border-none rounded-full px-3 text-slate-500 text-xs py-0.5">
                        {s}
                      </Tag>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

const Tag = ({ children, className }: any) => (
  <span className={`inline-block ${className}`}>
    {children}
  </span>
);

export default CategoryPage;
