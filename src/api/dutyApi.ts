import client from './client';
import type { ApiResponse, Duty } from '../types';

export const dutyApi = {
  getTodayDuty: () => client.get<ApiResponse<Duty>>('/gm/today-duty'),
  getHistory: () => client.get<ApiResponse<Duty[]>>('/gm/duties/history'),
  getDashboard: () => client.get('/gm/dashboard'),
};
