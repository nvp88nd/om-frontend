import { api } from './core/api';
import type {
  ChatRoom,
  ChatMessage,
  CreateRoomPayload
} from '@/interfaces/chat.interface';

export const chatApi = {
  createRoom: (data: CreateRoomPayload) => api.post<ChatRoom>('/chat/rooms', data),
  getRooms: () => api.get<ChatRoom[]>('/chat/rooms'),
  getMessages: (roomId: string) => api.get<ChatMessage[]>(`/chat/rooms/${roomId}/messages`),
  markAsRead: (roomId: string) => api.patch<void>(`/chat/rooms/${roomId}/read`),
};
