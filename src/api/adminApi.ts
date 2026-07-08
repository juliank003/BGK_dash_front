import client from './client';
import type { AdminDashboard, ApiResponse, Cafe, Duty, PaginatedResponse, QrToken, Setting, ShiftLog, User } from '../types';

export const adminApi = {
  getDashboard: () => client.get<ApiResponse<AdminDashboard>>('/admin/dashboard'),

  getGameMasters: () => client.get<ApiResponse<User[]>>('/admin/game-masters'),
  createGameMaster: (data: Partial<User> & { password?: string }) =>
    client.post<ApiResponse<User>>('/admin/game-masters', data),
  updateGameMaster: (id: number, data: Partial<User> & { password?: string }) =>
    client.put<ApiResponse<User>>(`/admin/game-masters/${id}`, data),
  updateGMStatus: (id: number, status: 'active' | 'inactive') =>
    client.patch<ApiResponse<User>>(`/admin/game-masters/${id}/status`, { status }),

  getCafeOwners: () => client.get<ApiResponse<User[]>>('/admin/cafe-owners'),
  getCafeOwner: (id: number) => client.get<ApiResponse<User>>(`/admin/cafe-owners/${id}`),
  createCafeOwner: (data: Partial<User> & { password?: string }) =>
    client.post<ApiResponse<User>>('/admin/cafe-owners', data),
  updateCafeOwner: (id: number, data: Partial<User> & { password?: string }) =>
    client.put<ApiResponse<User>>(`/admin/cafe-owners/${id}`, data),
  updateCafeOwnerStatus: (id: number, status: 'active' | 'inactive') =>
    client.patch<ApiResponse<User>>(`/admin/cafe-owners/${id}/status`, { status }),
  assignCafeOwnerToCafe: (cafe: number, owner: number) =>
    client.post<ApiResponse>(`/admin/cafes/${cafe}/owners`, { owner_id: owner }),
  removeCafeOwnerFromCafe: (cafe: number, owner: number) =>
    client.delete<ApiResponse>(`/admin/cafes/${cafe}/owners/${owner}`),
  getAdminCafes: (status?: string) => client.get<ApiResponse<Cafe[]>>('/admin/cafes', { params: status ? { status } : undefined }),
  getCafes: (status?: string) => client.get<ApiResponse<Cafe[]>>('/admin/cafes', { params: status ? { status } : undefined }),
  createCafe: (data: { name: string; location?: string | null; status?: Cafe['status'] }) =>
    client.post<ApiResponse<Cafe>>('/admin/cafes', data),

  getDuties: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<Duty>>('/admin/duties', { params }),
  createDuty: (data: Partial<Duty>) => client.post<ApiResponse<Duty>>('/admin/duties', data),
  updateDuty: (id: number, data: Partial<Duty>) => client.put<ApiResponse<Duty>>(`/admin/duties/${id}`, data),
  cancelDuty: (id: number) => client.patch<ApiResponse>(`/admin/duties/${id}/cancel`),
  getCalendar: (year: number, month: number, params?: { cafe_id?: string }) =>
    client.get<ApiResponse<Duty[]>>('/admin/duties/calendar', { params: { year, month, ...params } }),

  getShiftLogs: (params?: Record<string, string>) =>
    client.get<PaginatedResponse<ShiftLog>>('/admin/shift-logs', { params }),

  getAdminRevenueReport: (params: Record<string, string | number | undefined>) =>
    client.get('/admin/reports/revenue', { params }),
  getAdminTopGamesReport: (params?: Record<string, string | number | undefined>) =>
    client.get('/admin/reports/top-games', { params }),
  getAdminTableStatsReport: (params?: Record<string, string | number | undefined>) =>
    client.get('/admin/reports/table-stats', { params }),
  getRevenue: (from: string, to: string, cafe_id?: string) =>
    client.get('/admin/reports/revenue', { params: { from, to, ...(cafe_id ? { cafe_id } : {}) } }),
  getTopGames: (limit = 10, cafe_id?: string) =>
    client.get('/admin/reports/top-games', { params: { limit, ...(cafe_id ? { cafe_id } : {}) } }),
  getTableStats: (cafe_id?: string) =>
    client.get('/admin/reports/table-stats', { params: cafe_id ? { cafe_id } : undefined }),

  getSettings: () => client.get<ApiResponse<Setting>>('/admin/settings'),
  updateSettings: (settings: Setting) => client.put<ApiResponse>('/admin/settings', { settings }),

  getQrTokens: () => client.get<ApiResponse<QrToken[]>>('/admin/qr-tokens'),
  createQrToken: (data: { cafe_id: number; label?: string; valid_until?: string }) =>
    client.post<ApiResponse<{ raw_token: string }>>('/admin/qr-tokens', data),
  revokeQrToken: (id: number) => client.patch<ApiResponse>(`/admin/qr-tokens/${id}/revoke`),
};
