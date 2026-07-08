import client from './client';
import type { ApiResponse, BoardGame } from '../types';

export const boardGameApi = {
  getAll: (params?: Record<string, string>) =>
    client.get<ApiResponse<BoardGame[]>>('/board-games', { params }),
  getById: (id: number) => client.get<ApiResponse<BoardGame>>(`/board-games/${id}`),
  create: (data: Partial<BoardGame>) => client.post<ApiResponse<BoardGame>>('/admin/board-games', data),
  update: (id: number, data: Partial<BoardGame>) =>
    client.put<ApiResponse<BoardGame>>(`/admin/board-games/${id}`, data),
  disable: (id: number) => client.delete<ApiResponse>(`/admin/board-games/${id}`),
};
