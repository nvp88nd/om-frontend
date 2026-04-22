import {
  Avatar,
  Badge,
  Button,
  Card,
  Empty,
  Input,
  Layout,
  List,
  Space,
  Spin,
  Typography,
  message,
} from 'antd';
import {
  PictureOutlined,
  ReloadOutlined,
  SearchOutlined,
  SendOutlined,
  ShopOutlined,
  SmileOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { chatApi } from '@/services';
import type { ChatMessage, ChatRoom } from '@/interfaces/chat.interface';
import { useAuth } from '@/contexts/AuthContext';

const { Sider, Content } = Layout;
const { Title, Text } = Typography;

const ChatPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeChat, setActiveChat] = useState<string>('');
  const [search, setSearch] = useState('');
  const [messageText, setMessageText] = useState('');
  const [isLoadingRooms, setIsLoadingRooms] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const fetchRooms = useCallback(async () => {
    setIsLoadingRooms(true);
    try {
      const data = await chatApi.getRooms();
      const roomList = data ?? [];
      setRooms(roomList);
      const incomingRoomId = (location.state as { roomId?: string } | null)?.roomId;
      if (incomingRoomId && roomList.some((room) => room.id === incomingRoomId)) {
        setActiveChat(incomingRoomId);
      } else if (!activeChat && roomList.length > 0) {
        setActiveChat(roomList[0].id);
      }
    } catch (error: any) {
      message.error(error.message || 'Không thể tải danh sách phòng chat');
      setRooms([]);
    } finally {
      setIsLoadingRooms(false);
    }
  }, [activeChat, location.state]);

  useEffect(() => {
    const incomingRoomId = (location.state as { roomId?: string } | null)?.roomId;
    if (incomingRoomId) {
      setActiveChat(incomingRoomId);
    }
  }, [location.state]);

  const fetchMessages = useCallback(async (roomId: string) => {
    if (!roomId) return;

    setIsLoadingMessages(true);
    try {
      const data = await chatApi.getMessages(roomId);
      setMessages(data ?? []);
      await chatApi.markAsRead(roomId);
    } catch (error: any) {
      message.error(error.message || 'Không thể tải tin nhắn');
      setMessages([]);
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat);
    }
  }, [activeChat, fetchMessages]);

  const normalizedRooms = useMemo(() => {
    return rooms
      .map((room) => {
        const isCustomer = room.customer?.id === user?.id;
        const displayName = isCustomer
          ? room.shop?.name || 'Cửa hàng'
          : room.customer?.full_name || room.customer?.email || 'Khách hàng';

        const sortedMessages = [...(room.messages || [])].sort((a, b) => {
          const aTime = new Date(a.created_at || a.createdAt || 0).getTime();
          const bTime = new Date(b.created_at || b.createdAt || 0).getTime();
          return bTime - aTime;
        });

        const lastMessage = sortedMessages[0];
        const unread = (room.messages || []).filter((item) => !item.is_read && item.sender?.id !== user?.id).length;

        return {
          ...room,
          displayName,
          lastMessage: lastMessage?.content || 'Chưa có tin nhắn',
          lastTime: lastMessage?.created_at || lastMessage?.createdAt,
          unread,
        };
      })
      .filter((room) => room.displayName.toLowerCase().includes(search.trim().toLowerCase()));
  }, [rooms, search, user?.id]);

  const activeRoom = useMemo(
    () => normalizedRooms.find((room) => room.id === activeChat),
    [normalizedRooms, activeChat],
  );

  const handleSendMessage = useCallback(async () => {
    const content = messageText.trim();
    if (!content || !activeChat) return;

    setIsSending(true);
    try {
      const sent = await chatApi.sendMessage({
        room_id: activeChat,
        content,
        message_type: 'text',
      });
      setMessages((prev) => [...prev, sent]);
      setMessageText('');
      await fetchRooms();
    } catch (error: any) {
      message.error(error.message || 'Không thể gửi tin nhắn');
    } finally {
      setIsSending(false);
    }
  }, [activeChat, fetchRooms, messageText]);

  return (
    <Card className="rounded-2xl border-none shadow-xl overflow-hidden p-0 h-[calc(100vh-180px)]">
      <Layout className="h-full bg-white">
        <Sider width={320} theme="light" className="border-r border-slate-100 p-0 overflow-auto">
          <div className="p-4 border-b border-slate-50 space-y-3">
            <div className="flex items-center justify-between">
              <Title level={4} className="!m-0 font-black">Trò chuyện</Title>
              <Button size="small" icon={<ReloadOutlined />} onClick={fetchRooms} loading={isLoadingRooms} />
            </div>
            <Input
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Tìm phòng chat..."
              className="rounded-xl bg-slate-50 border-none h-10"
              allowClear
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {isLoadingRooms ? (
            <div className="py-8 text-center"><Spin /></div>
          ) : (
            <List
              dataSource={normalizedRooms}
              locale={{ emptyText: <Empty description="Không có cuộc hội thoại nào" /> }}
              renderItem={(item: any) => (
                <List.Item
                  className={`px-4 py-4 cursor-pointer hover:bg-slate-50 transition-colors ${activeChat === item.id ? 'bg-primary/5 border-r-4 border-primary' : ''}`}
                  onClick={() => setActiveChat(item.id)}
                >
                  <List.Item.Meta
                    avatar={
                      <Badge count={item.unread} size="small" offset={[-2, 35]}>
                        <Avatar icon={item.shop?.id ? <ShopOutlined /> : <UserOutlined />} className={item.shop?.id ? 'bg-primary' : 'bg-blue-500'} />
                      </Badge>
                    }
                    title={
                      <div className="flex justify-between items-center gap-2">
                        <Text strong className="text-sm line-clamp-1">{item.displayName}</Text>
                        <Text type="secondary" className="text-[10px]">
                          {item.lastTime ? new Date(item.lastTime).toLocaleDateString('vi-VN') : ''}
                        </Text>
                      </div>
                    }
                    description={<Text type="secondary" className="text-xs line-clamp-1">{item.lastMessage}</Text>}
                  />
                </List.Item>
              )}
            />
          )}
        </Sider>

        <Content className="flex flex-col h-full">
          <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-white">
            <Space size="middle">
              <Avatar icon={activeRoom?.shop?.id ? <ShopOutlined /> : <UserOutlined />} className="bg-primary shadow-sm" />
              <div>
                <Title level={5} className="!m-0 leading-none">{activeRoom?.displayName || 'Chưa chọn cuộc hội thoại'}</Title>
                <Text type="secondary" className="text-[10px]">
                  {activeRoom ? 'Đã kết nối trực tuyến' : 'Hãy chọn một người để bắt đầu trò chuyện'}
                </Text>
              </div>
            </Space>
          </div>

          <div className="flex-1 p-6 overflow-auto bg-slate-50/50 space-y-4">
            {isLoadingMessages ? (
              <div className="py-8 text-center"><Spin /></div>
            ) : messages.length === 0 ? (
              <Empty description="Chưa có tin nhắn nào" />
            ) : (
              messages.map((msg) => {
                const senderId = msg.sender?.id || msg.sender_id;
                const isMine = senderId === user?.id;
                const created = msg.created_at || msg.createdAt;

                return (
                  <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl shadow-sm text-sm ${isMine ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none'}`}>
                      {msg.content}
                      <div className={`text-[10px] mt-1 text-right ${isMine ? 'text-white/70' : 'text-slate-400'}`}>
                        {created ? new Date(created).toLocaleString('vi-VN') : ''}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-4 border-t border-slate-100 bg-white">
            <div className="flex items-center gap-3">
              <Button type="text" icon={<PictureOutlined className="text-xl text-slate-400" />} />
              <Button type="text" icon={<SmileOutlined className="text-xl text-slate-400" />} />
              <Input
                placeholder="Nhập tin nhắn..."
                className="flex-1 h-12 rounded-2xl bg-slate-50 border-none px-4"
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                onPressEnter={handleSendMessage}
                disabled={!activeChat}
              />
              <Button
                type="primary"
                icon={<SendOutlined />}
                className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-md"
                disabled={!messageText.trim() || !activeChat}
                loading={isSending}
                onClick={handleSendMessage}
              />
            </div>
          </div>
        </Content>
      </Layout>
    </Card>
  );
};

export default ChatPage;