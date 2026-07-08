import client from './client';
import type { ApiResponse, Cafe, Duty, OwnerDailyReport, OwnerDashboard, OwnerMonthlyReport } from '../types';

interface DutyActionPayload {
  notes?: string;
}

type OwnerParams = Record<string, string | number | undefined>;

export const ownerApi = {
  getOwnerCafes: () => client.get<ApiResponse<Cafe[]>>('/owner/cafes'),
  getOwnerDashboard: (params?: OwnerParams) => client.get<ApiResponse<OwnerDashboard>>('/owner/dashboard', { params }),
  getOwnerTodayDuties: (params?: OwnerParams) => client.get<ApiResponse<Duty[]>>('/owner/duties/today', { params }),
  startOwnerDuty: (dutyId: number, payload: DutyActionPayload = {}) =>
    client.post<ApiResponse<Duty>>(`/owner/duties/${dutyId}/start`, payload),
  endOwnerDuty: (dutyId: number, payload: DutyActionPayload = {}) =>
    client.post<ApiResponse<Duty>>(`/owner/duties/${dutyId}/end`, payload),
  getOwnerDailyReport: (params: OwnerParams) =>
    client.get<ApiResponse<OwnerDailyReport>>('/owner/reports/daily', { params }),
  getOwnerMonthlyReport: (params: OwnerParams) =>
    client.get<ApiResponse<OwnerMonthlyReport>>('/owner/reports/monthly', { params }),
};
