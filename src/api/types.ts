export const API_BASE =
  import.meta.env.VITE_API_BASE_URL ??
  "https://consuldent-service.onrender.com/api/v1";

export type UserRole = "doctor" | "clinic";

export interface TokenResponse {
  access_token: string;
  token_type: "bearer";
  role: UserRole;
}

export interface DoctorRegister {
  username: string;
  password: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  specialization?: string;
}

export interface DoctorLogin {
  username: string;
  password: string;
}

export interface ClinicLogin {
  email: string;
  pin: string;
}

export interface ClinicRegister {
  name: string;
  email: string;
  pin: string;
  pin_confirm: string;
  address?: string;
}

export interface DoctorOut {
  id: string;
  username: string;
  email: string | null;
  first_name: string;
  last_name: string;
  specialization: string;
  full_name: string;
  created_at: string;
}

export interface ClinicOut {
  id: string;
  doctor_id: string;
  name: string;
  address: string;
  email: string;
  created_at: string;
}

export interface ClinicInviteOut {
  id: string;
  token: string;
  register_path: string;
  created_at: string;
  used: boolean;
  is_expired: boolean;
  is_pin_reset: boolean;
}

export interface ClinicInviteValidate {
  token: string;
  is_pin_reset: boolean;
  is_expired: boolean;
  used: boolean;
}

export interface AppointmentOut {
  id: string;
  doctor_id: string;
  clinic_id: string;
  patient_name: string;
  date: string;
  time: string;
  is_paid: boolean;
  created_at: string;
}

export interface AppointmentCreate {
  clinic_id: string;
  patient_name: string;
  date: string;
  time: string;
  is_paid?: boolean;
}

export interface ClinicAppointmentCreate {
  patient_name: string;
  date: string;
  time: string;
  is_paid?: boolean;
  doctor_id?: string | null;
}

export interface AppointmentRequestOut {
  id: string;
  doctor_id: string;
  clinic_id: string;
  patient_name: string;
  date: string;
  time: string;
  is_paid: boolean;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

export type RecurrenceType = "daily" | "weekly" | "monthly" | "yearly";

export interface AvailabilityOut {
  id: string;
  recurrence_type: RecurrenceType;
  day: number;
  month: number | null;
  start_time: string;
  end_time: string;
  slot_duration: number;
  buffer_minutes: number;
}

export interface AvailabilityCreate {
  recurrence_type: RecurrenceType;
  day: number;
  month?: number | null;
  start_time: string;
  end_time: string;
  slot_duration?: number;
  buffer_minutes?: number;
}

export interface CalendarEvent {
  title: string;
  start: string;
  end: string;
  color: string;
  extended_props?: Record<string, unknown> | null;
}

export type CalendarAccessAction = "approve" | "reject" | "revoke";

export type CalendarAccessStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "revoked";

export interface CalendarAccessOut {
  id: string;
  clinic_id: string;
  doctor_id: string;
  status: CalendarAccessStatus;
  requested_at: string;
  approved_at?: string | null;
  revoked_at?: string | null;
  clinic_name?: string;
  doctor_name?: string;
}

export interface MessageResponse {
  message: string;
}
