import { api } from './api';

export interface User {
    id: number;
    username: string;
    email: string;
}

export interface CreateUserPayload {
    username: string;
    email: string;
}

export const userApi = {
    getAllUser: (payload?: Record<string, unknown>) =>
        api.get<User[]>('/user/get-all', payload),

    getUserById: (id: string | number) =>
        api.get<User>(`/user/get-by-id/${id}`),

    createUser: (data: CreateUserPayload) =>
        api.post<User>('user/create', data),
};
