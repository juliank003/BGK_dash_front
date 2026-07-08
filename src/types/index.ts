export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'game_master' | 'cafe_owner';
  status: 'active' | 'inactive';
  can_manage_tables?: boolean;
  created_at: string;
  cafes?: Cafe[];
}

export interface Cafe {
  id: number;
  name: string;
  location: string | null;
  status: 'active' | 'inactive';
}

export interface Duty {
  id: number;
  user_id: number;
  cafe_id: number;
  duty_date: string;
  scheduled_start_time: string;
  scheduled_end_time: string;
  actual_start_time: string | null;
  actual_end_time: string | null;
  status: 'scheduled' | 'started' | 'completed' | 'missed' | 'cancelled';
  notes: string | null;
  created_by: number;
  created_at: string;
  user?: User;
  cafe?: Pick<Cafe, 'id' | 'name' | 'location'>;
}

export interface ShiftLog {
  id: number;
  duty_id: number | null;
  user_id: number;
  cafe_id: number;
  action: 'start' | 'end' | 'failed_start' | 'failed_end';
  result: 'success' | 'failed';
  failure_reason: string | null;
  ip_address: string | null;
  device_info: string | null;
  created_at: string;
  user?: Pick<User, 'id' | 'name'>;
  cafe?: Pick<Cafe, 'id' | 'name'>;
  duty?: { id: number; duty_date: string };
}

export interface BoardGame {
  id: number;
  name: string;
  category: string | null;
  min_players: number;
  max_players: number;
  average_duration: number | null;
  status: 'active' | 'inactive';
  play_count?: number;
  created_at: string;
}

export interface GamingTable {
  id: number;
  table_number: string;
  players_count: number;
  start_time: string;
  end_time: string | null;
  status: 'active' | 'ended' | 'cancelled';
  total_charge: number;
  price_per_person_per_hour?: number | null;
  duration_minutes: number | null;
  cafe_id: number;
  created_by: number;
  closed_by: number | null;
  created_at: string;
  board_games?: Pick<BoardGame, 'id' | 'name'>[];
  cafe?: Pick<Cafe, 'id' | 'name'>;
}

export interface RevenueReport {
  daily: { date: string; total: number }[];
  monthly: { month: number; total: number }[];
  total: number;
}

export interface TopGame {
  id: number;
  name: string;
  category: string | null;
  play_count: number;
}

export interface TableStats {
  total_tables: number;
  avg_duration_minutes: number;
  avg_players: number;
}

export interface AdminDashboard {
  today_revenue: number;
  active_tables: number;
  total_players_today: number;
  duties_today: number;
  working_gms: number;
  late_duties: number;
  completed_duties: number;
  top_game_today: string | null;
}

export interface OwnerDashboard {
  today_revenue: number;
  monthly_revenue: number;
  active_tables: number;
  total_players_today: number;
  today_duties: number;
  started_duties: number;
  completed_duties: number;
  missed_duties: number;
  top_game_today: string | TopGame | null;
  duties?: Duty[];
  today_duties_list?: Duty[];
}

export interface OwnerDailyReport {
  date: string;
  total_revenue: number;
  ended_tables_count: number;
  active_tables_count: number;
  total_players: number;
  completed_duties: number;
  started_duties: number;
  missed_duties: number;
  top_games: TopGame[];
}

export interface OwnerMonthlyReport {
  year: number;
  month: number;
  total_revenue: number;
  daily_revenue_breakdown: { date: string; total: number; revenue?: number }[];
  total_ended_tables: number;
  average_players: number;
  completed_duties: number;
  missed_duties: number;
  top_games: TopGame[];
}

export interface QrToken {
  id: number;
  cafe: Pick<Cafe, 'id' | 'name'>;
  label: string | null;
  status: 'active' | 'revoked';
  valid_from: string | null;
  valid_until: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Setting {
  [key: string]: string | null;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    total: number;
    last_page: number;
    current_page: number;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export type EventStatus = 'draft' | 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
export type EventGmAttendanceStatus = 'assigned' | 'confirmed' | 'attended' | 'absent' | 'cancelled';
export type ReservationStatus = 'reserved' | 'confirmed' | 'arrived' | 'no_show' | 'cancelled';
export type ParticipantGender = 'male' | 'female';
export type OccupationType = 'student' | 'employee' | 'freelancer' | 'unemployed' | 'other';
export type PaymentStatus = 'unpaid' | 'paid' | 'free' | 'refunded';

export interface EventGameMasterAssignment {
  id?: number;
  event_id?: number;
  game_master_id?: number;
  assigned_by_admin_id?: number;
  attendance_status: EventGmAttendanceStatus;
  check_in_at: string | null;
  check_out_at: string | null;
  notes: string | null;
  game_master?: Pick<User, 'id' | 'name' | 'email'>;
  assigned_by_admin?: Pick<User, 'id' | 'name' | 'email'>;
}

export interface ReservationGroup {
  id: number;
  event_id?: number;
  group_name: string;
  contact_name: string | null;
  contact_phone: string | null;
  reserved_people_count: number;
  cost_per_person_syp: number;
  reservation_status: ReservationStatus;
  notes: string | null;
}

export interface EventParticipant {
  id: number;
  event_id?: number;
  full_name: string;
  phone_number: string | null;
  gender: ParticipantGender | null;
  occupation_type: OccupationType | null;
  study_or_work_details: string | null;
  city: string | null;
  area: string | null;
  reservation_group_id: number | null;
  payment_status: PaymentStatus;
  paid_amount_syp: number;
  attended_at: string | null;
  added_by_game_master_id?: number | null;
  added_by_game_master?: Pick<User, 'id' | 'name'>;
  reservation_group?: Pick<ReservationGroup, 'id' | 'group_name'>;
}

export interface EventFinancialSummary {
  event_id: number;
  event_title: string;
  expected_people_count: number;
  reserved_people_count: number;
  actual_attendees_count: number;
  cost_per_person_syp: number;
  expected_revenue_from_expected_count: number;
  expected_revenue_from_reservations: number;
  actual_revenue_from_paid_participants: number;
  unpaid_participants_count: number;
  free_participants_count: number;
  refunded_participants_count: number;
  no_show_groups_count: number;
  assigned_game_masters_count: number;
  attended_game_masters_count: number;
  absent_game_masters_count: number;
}

export interface Event {
  id: number;
  created_by_admin_id: number;
  title: string;
  description: string | null;
  location_name: string | null;
  location_address: string | null;
  start_at: string;
  end_at: string;
  status: EventStatus;
  expected_people_count: number;
  cost_per_person_syp: number;
  assigned_game_masters_count?: number;
  actual_attendees_count?: number;
  game_master_assignments?: EventGameMasterAssignment[];
  reservation_groups?: ReservationGroup[];
  participants?: EventParticipant[];
  financial_summary?: EventFinancialSummary;
}
