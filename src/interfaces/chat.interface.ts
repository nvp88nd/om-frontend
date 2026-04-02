export interface ChatRoom {
  id: string;
  shop?: {
    id: string;
    name?: string;
    logo_url?: string;
    owner?: {
      id: string;
      full_name?: string;
      email?: string;
    };
  };
  customer?: {
    id: string;
    full_name?: string;
    email?: string;
    avatar_url?: string;
  };
  created_at?: string;
  messages?: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  room_id?: string;
  room?: {
    id: string;
  };
  sender_id?: string;
  sender?: {
    id: string;
    full_name?: string;
    email?: string;
    avatar_url?: string;
  };
  content: string;
  message_type: string;
  is_read: boolean;
  createdAt?: string;
  created_at?: string;
}

export interface CreateRoomPayload {
  shop_id: string;
}

export interface SendMessagePayload {
  room_id: string;
  content: string;
  message_type?: string;
}
