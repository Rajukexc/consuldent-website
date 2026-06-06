import { api } from "./client";
import type {
  AppointmentCreate,
  AppointmentOut,
  AppointmentRequestOut,
  AvailabilityCreate,
  AvailabilityOut,
  CalendarAccessAction,
  CalendarAccessOut,
  CalendarEvent,
  ClinicAppointmentCreate,
  ClinicInviteOut,
  ClinicInviteValidate,
  ClinicLogin,
  ClinicOut,
  ClinicRegister,
  DoctorLogin,
  DoctorOut,
  DoctorRegister,
  MessageResponse,
  TokenResponse,
} from "./types";

// Auth
export const authApi = {
  doctorRegister: (body: DoctorRegister) =>
    api<TokenResponse>("/auth/doctor/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  doctorLogin: (body: DoctorLogin) =>
    api<TokenResponse>("/auth/doctor/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  clinicLogin: (body: ClinicLogin) =>
    api<TokenResponse>("/auth/clinic/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  validateInvite: (token: string) =>
    api<ClinicInviteValidate>(`/auth/clinic/register/${token}`),
  clinicRegister: (token: string, body: ClinicRegister) =>
    api<MessageResponse>(`/auth/clinic/register/${token}`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  meDoctor: () => api<DoctorOut>("/auth/me/doctor"),
  meClinic: () => api<ClinicOut>("/auth/me/clinic"),
};

// Clinics
export const clinicsApi = {
  list: () => api<ClinicOut[]>("/clinics"),
  createInvite: (clinicId?: string) => {
    const qs = clinicId ? `?clinic_id=${clinicId}` : "";
    return api<ClinicInviteOut>(`/clinics/invites${qs}`, { method: "POST" });
  },
  listInvites: () => api<ClinicInviteOut[]>("/clinics/invites"),
};

// Appointments
export const appointmentsApi = {
  doctorList: () => api<AppointmentOut[]>("/appointments/doctor"),
  doctorCreate: (body: AppointmentCreate) =>
    api<AppointmentOut>("/appointments/doctor", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  clinicList: () => api<AppointmentOut[]>("/appointments/clinic"),
  clinicCreate: (body: ClinicAppointmentCreate) =>
    api<AppointmentOut>("/appointments/clinic", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  createRequest: (body: Omit<ClinicAppointmentCreate, "doctor_id">) =>
    api<AppointmentRequestOut>("/appointments/requests", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  handleRequest: (requestId: string, action: "approve" | "reject") =>
    api<AppointmentOut>(`/appointments/requests/${requestId}/${action}`, {
      method: "POST",
    }),
};

// Availability
export const availabilityApi = {
  list: () => api<AvailabilityOut[]>("/availability"),
  create: (body: AvailabilityCreate) =>
    api<AvailabilityOut>("/availability", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

// Calendar
export const calendarApi = {
  doctor: (start?: string, end?: string) => {
    const params = new URLSearchParams();
    if (start) params.set("start", start);
    if (end) params.set("end", end);
    const qs = params.toString() ? `?${params}` : "";
    return api<CalendarEvent[]>(`/calendar/doctor${qs}`);
  },
  clinic: (start?: string, end?: string) => {
    const params = new URLSearchParams();
    if (start) params.set("start", start);
    if (end) params.set("end", end);
    const qs = params.toString() ? `?${params}` : "";
    return api<CalendarEvent[]>(`/calendar/clinic${qs}`);
  },
};

// Calendar access
export const calendarAccessApi = {
  clinicList: () => api<CalendarAccessOut[]>("/calendar-access/clinic"),
  clinicRequest: (doctorId: string) =>
    api<CalendarAccessOut>(`/calendar-access/clinic/request/${doctorId}`, {
      method: "POST",
    }),
  clinicDoctors: () => api<DoctorOut[]>("/calendar-access/clinic/doctors"),
  doctorList: () => api<CalendarAccessOut[]>("/calendar-access/doctor"),
  doctorAction: (inviteId: string, action: CalendarAccessAction) =>
    api<CalendarAccessOut>(`/calendar-access/doctor/${inviteId}`, {
      method: "POST",
      body: JSON.stringify({ action }),
    }),
};
