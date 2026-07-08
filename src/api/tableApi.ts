import client from './client';
import type { ApiResponse, GamingTable, PaginatedResponse } from '../types';

export interface CreateTablePayload {
  table_number: string;
  players_count: number;
  board_game_ids: number[];
  cafe_id: number;
  start_time?: string;
  price_per_person_per_hour?: number;
}

export interface UpdateTablePayload {
  table_number: string;
  players_count: number;
  board_game_ids: number[];
  price_per_person_per_hour?: number;
}

export const tableApi = {
  getAll: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<GamingTable>>('/tables', { params }),
  getActive: () => client.get<ApiResponse<GamingTable[]>>('/tables/active'),
  getById: (id: number) => client.get<ApiResponse<GamingTable>>(`/tables/${id}`),
  create: (data: CreateTablePayload) =>
    client.post<ApiResponse<GamingTable>>('/tables', data),
  update: (id: number, data: Partial<UpdateTablePayload>) =>
    client.put<ApiResponse<GamingTable>>(`/tables/${id}`, data),
  end: (id: number, total_charge: number) =>
    client.post<ApiResponse<GamingTable>>(`/tables/${id}/end`, { total_charge }),
  cancel: (id: number) =>
    client.patch<ApiResponse<GamingTable>>(`/tables/${id}/cancel`),
};
