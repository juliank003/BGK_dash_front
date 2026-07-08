import client from './client';
import type { ApiResponse, User } from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    client.post<ApiResponse<{ token: string; user: User }>>('/login', { email, password }),

  logout: () => client.post<ApiResponse>('/logout'),

  me: () => client.get<ApiResponse<User>>('/me'),
};
