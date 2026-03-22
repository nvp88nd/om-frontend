import { Layout, List, Avatar, Input, Button, Typography, Badge, Card, Space } from 'antd';
import { SendOutlined, PictureOutlined, SmileOutlined, SearchOutlined, UserOutlined, ShopOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Sider, Content } = Layout;
const { Title, Text } = Typography;

const ChatPage = () => {
  const [activeChat, setActiveChat] = useState('1');
  const [messageText, setMessageText] = useState('');

  const mockChats = [
    { id: '1', name: 'Tech World Official', lastMsg: 'Sản phẩm của bạn đã được đóng gói và chuẩn bị giao cho đơn vị vận chuyển.', time: '10:30', unread: 1, type: 'SHOP' },
    { id: '2', name: 'Hỗ trợ OpenMarket', lastMsg: 'Chào bạn, OpenMarket có thể giúp gì cho bạn?', time: 'Hôm qua', unread: 0, type: 'SYSTEM' },
    { id: '3', name: 'Mix & Match Store', lastMsg: 'Dạ shop còn size L màu xanh ạ!', time: 'Thứ 2', unread: 0, type: 'SHOP' },
  ];

  const mockMessages = [
    { id: 'm1', text: 'Chào shop, iPhone 15 Pro Max màu Titan Tự Nhiên còn hàng không ạ?', sender: 'me', time: '10:15' },
    { id: 'm2', text: 'Chào bạn, hiện tại màu Titan Tự Nhiên bên shop vẫn còn sẵn hàng ạ. Bạn đặt ngay để shop kịp giao trong ngày nhé!', sender: 'other', time: '10:18' },
    { id: 'm3', text: 'Ok shop, mình vừa đặt đơn hàng #ORD-9921 rồi đó.', sender: 'me', time: '10:25' },
    { id: 'm4', text: 'Sản phẩm của bạn đã được đóng gói và chuẩn bị giao cho đơn vị vận chuyển.', sender: 'other', time: '10:30' },
  ];

  return (
    <Card className="rounded-2xl border-none shadow-xl overflow-hidden p-0 h-[calc(100vh-180px)]">
      <Layout className="h-full bg-white">
        {/* Chat List Sider */}
        <Sider width={320} theme="light" className="border-r border-slate-100 p-0 overflow-auto">
          <div className="p-4 border-b border-slate-50">
            <Title level={4} className="!m-0 font-black mb-4">Chat</Title>
            <Input 
              prefix={<SearchOutlined className="text-slate-400" />} 
              placeholder="Tìm kiếm cuộc trò chuyện..." 
              className="rounded-xl bg-slate-50 border-none h-10"
            />
          </div>
          <List
            dataSource={mockChats}
            renderItem={(item) => (
              <List.Item 
                className={`px-4 py-4 cursor-pointer hover:bg-slate-50 transition-colors ${activeChat === item.id ? 'bg-primary/5 border-r-4 border-primary' : ''}`}
                onClick={() => setActiveChat(item.id)}
              >
                <List.Item.Meta
                  avatar={
                    <Badge count={item.unread} size="small" offset={[-2, 35]}>
                      <Avatar icon={item.type === 'SHOP' ? <ShopOutlined /> : <UserOutlined />} className={item.type === 'SHOP' ? 'bg-primary' : 'bg-blue-500'} />
                    </Badge>
                  }
                  title={<div className="flex justify-between items-center"><Text strong className="text-sm">{item.name}</Text><Text type="secondary" className="text-[10px]">{item.time}</Text></div>}
                  description={<Text type="secondary" className="text-xs line-clamp-1">{item.lastMsg}</Text>}
                />
              </List.Item>
            )}
          />
        </Sider>

        {/* Chat Window Content */}
        <Content className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
            <Space size="middle">
              <Avatar icon={<ShopOutlined />} className="bg-primary shadow-sm" />
              <div>
                <Title level={5} className="!m-0 leading-none">Tech World Official</Title>
                <Text type="success" className="text-[10px] font-medium">Đang trực tuyến</Text>
              </div>
            </Space>
            <Button type="link" className="font-medium">Xem Shop</Button>
          </div>

          {/* Messages area */}
          <div className="flex-1 p-6 overflow-auto bg-slate-50/50 space-y-4">
            {mockMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm text-sm ${msg.sender === 'me' ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none'}`}>
                  {msg.text}
                  <div className={`text-[10px] mt-1 text-right ${msg.sender === 'me' ? 'text-white/70' : 'text-slate-400'}`}>{msg.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Input area */}
          <div className="p-4 border-t border-slate-100 bg-white">
            <div className="flex items-center gap-3">
              <Button type="text" icon={<PictureOutlined className="text-xl text-slate-400" />} />
              <Button type="text" icon={<SmileOutlined className="text-xl text-slate-400" />} />
              <Input 
                placeholder="Nhập tin nhắn của bạn..." 
                className="flex-1 h-12 rounded-2xl bg-slate-50 border-none px-4"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onPressEnter={() => {
                  if (messageText.trim()) {
                    messageText.trim();
                    setMessageText('');
                  }
                }}
              />
              <Button 
                type="primary" 
                icon={<SendOutlined />} 
                className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md"
                disabled={!messageText.trim()}
              />
            </div>
          </div>
        </Content>
      </Layout>
    </Card>
  );
};

export default ChatPage;
