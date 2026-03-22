import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import { HomeOutlined } from '@ant-design/icons';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
      <Result
        status="404"
        title={<span className="text-5xl font-black text-slate-900">404</span>}
        subTitle={
          <div className="mt-4">
            <p className="text-xl font-bold text-slate-700 m-0">Rất tiếc, trang bạn tìm kiếm không tồn tại!</p>
            <p className="text-slate-500 mt-2">Đường dẫn có thể bị sai hoặc trang đã được di chuyển.</p>
          </div>
        }
        extra={
          <Button 
            type="primary" 
            size="large" 
            icon={<HomeOutlined />}
            onClick={() => navigate('/')}
            className="h-12 px-8 font-bold rounded-lg shadow-lg shadow-orange-200 border-none mt-4"
          >
            Quay về Trang chủ
          </Button>
        }
      />
    </div>
  );
};

export default NotFoundPage;
