/**
 * Types for Supabase tables. RLS and schema are applied in the database (e.g. via MCP).
 */
export type ProfileRole = 'client' | 'barber' | 'admin';

export interface Profile {
  id: string;
  role: ProfileRole;
  full_name: string | null;
  phone: string | null;
  created_at: string;
}

export interface Service {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
  active: boolean;
}

export type BarberProfession = 'pocetnik' | 'ekspert' | 'senior';

export interface Barber {
  id: string;
  display_name: string;
  active: boolean;
  profession: BarberProfession;
}

export type ShopDefaultLanguage = 'sr' | 'en';

export interface ShopSettings {
  id: number;
  open_time: string; // "09:00" HH:mm
  close_time: string; // "17:00" HH:mm
  default_language: ShopDefaultLanguage;
}

export type AppointmentStatus =
  | 'upcoming'
  | 'arrived'
  | 'completed'
  | 'no_show'
  | 'canceled';

export interface Appointment {
  id: string;
  client_id: string;
  barber_id: string;
  service_id: string;
  start_time: string;
  end_time: string;
  status: AppointmentStatus;
  internal_note: string | null;
  notification_ids: Record<string, unknown> | null;
  created_at: string;
}

export interface BarberBreak {
  id: string;
  barber_id: string;
  break_start: string;
  break_end: string;
  created_at: string;
}
