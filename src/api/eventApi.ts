import client from './client';
import type {
  ApiResponse,
  Event,
  EventFinancialSummary,
  EventGameMasterAssignment,
  EventParticipant,
  ReservationGroup,
} from '../types';

export type EventFilters = {
  status?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
};

export const eventApi = {
  getEvents: (filters?: EventFilters) =>
    client.get<ApiResponse<Event[]> | { data: Event[]; meta?: unknown }>('/events', { params: filters }),
  getEvent: (id: number) => client.get<ApiResponse<Event>>(`/events/${id}`),
  createEvent: (data: Partial<Event>) => client.post<ApiResponse<Event>>('/events', data),
  updateEvent: (id: number, data: Partial<Event>) => client.put<ApiResponse<Event>>(`/events/${id}`, data),
  deleteEvent: (id: number) => client.delete<ApiResponse>(`/events/${id}`),
  cancelEvent: (id: number) => client.patch<ApiResponse>(`/events/${id}/cancel`),
  completeEvent: (id: number) => client.patch<ApiResponse>(`/events/${id}/complete`),

  getMyEvents: () => client.get<ApiResponse<Event[]>>('/my-events'),
  getMyEvent: (id: number) => client.get<ApiResponse<Event>>(`/my-events/${id}`),

  assignGameMaster: (eventId: number, gameMasterId: number) =>
    client.post<ApiResponse<EventGameMasterAssignment[]>>(`/events/${eventId}/game-masters`, { game_master_id: gameMasterId }),
  removeGameMaster: (eventId: number, gameMasterId: number) =>
    client.delete<ApiResponse>(`/events/${eventId}/game-masters/${gameMasterId}`),
  updateGameMasterAttendance: (eventId: number, gameMasterId: number, data: Partial<EventGameMasterAssignment>) =>
    client.patch<ApiResponse<EventGameMasterAssignment>>(`/events/${eventId}/game-masters/${gameMasterId}/attendance`, data),

  getReservationGroups: (eventId: number) =>
    client.get<ApiResponse<ReservationGroup[]>>(`/events/${eventId}/reservation-groups`),
  createReservationGroup: (eventId: number, data: Partial<ReservationGroup>) =>
    client.post<ApiResponse<ReservationGroup>>(`/events/${eventId}/reservation-groups`, data),
  updateReservationGroup: (id: number, data: Partial<ReservationGroup>) =>
    client.put<ApiResponse<ReservationGroup>>(`/reservation-groups/${id}`, data),
  deleteReservationGroup: (id: number) => client.delete<ApiResponse>(`/reservation-groups/${id}`),

  getParticipants: (eventId: number) => client.get<ApiResponse<EventParticipant[]>>(`/events/${eventId}/participants`),
  createParticipant: (eventId: number, data: Partial<EventParticipant>) =>
    client.post<ApiResponse<EventParticipant>>(`/events/${eventId}/participants`, data),
  getParticipant: (id: number) => client.get<ApiResponse<EventParticipant>>(`/participants/${id}`),
  updateParticipant: (id: number, data: Partial<EventParticipant>) =>
    client.put<ApiResponse<EventParticipant>>(`/participants/${id}`, data),
  deleteParticipant: (id: number) => client.delete<ApiResponse>(`/participants/${id}`),

  getEventSummary: (eventId: number) =>
    client.get<ApiResponse<EventFinancialSummary>>(`/events/${eventId}/summary`),
};
