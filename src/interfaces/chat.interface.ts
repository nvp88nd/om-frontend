export interface ChatRoom {
  id: string;
  user_id: string;
  shop_id: string;
  shop_name: string;
  shop_logo?: string;
  user_name: string;
  user_avatar?: string;
  last_message?: string;
  last_message_at?: string;
  unread_count: number;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_id: string;
  content: string;
  message_type: string;
  is_read: boolean;
  createdAt: string;
}

export interface CreateRoomPayload {
  shop_id: string;
}

export interface SendMessagePayload {
  room_id: string;
  content: string;
  message_type?: string;
}
