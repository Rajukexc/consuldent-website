import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(time: string): string {
  const [h, m] = time.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${h12}:${m?.slice(0, 2) ?? "00"} ${ampm}`;
}

export function formatDate(date: string): string {
  return new Date(date + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Normalize time to HH:MM:SS for API */
export function toApiTime(time: string): string {
  const parts = time.split(":");
  if (parts.length === 2) return `${time}:00`;
  return time;
}

/** From calendar click → form values */
export function slotFromDate(date: Date): { date: string; time: string } {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const h = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return {
    date: `${y}-${m}-${d}`,
    time: `${h}:${min}:00`,
  };
}

export function registerUrl(token: string): string {
  return `${window.location.origin}/register/${token}`;
}

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const MONTHS = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function describeAvailability(rule: {
  recurrence_type: string;
  day: number;
  month: number | null;
  start_time: string;
  end_time: string;
}): string {
  const start = rule.start_time.slice(0, 5);
  const end = rule.end_time.slice(0, 5);
  switch (rule.recurrence_type) {
    case "daily":
      return `Daily ${start}–${end}`;
    case "weekly":
      return `${WEEKDAYS[rule.day] ?? "Day"} ${start}–${end}`;
    case "monthly":
      return `Monthly day ${rule.day} ${start}–${end}`;
    case "yearly":
      return `${MONTHS[rule.month ?? 0] ?? ""} ${rule.day} ${start}–${end}`;
    default:
      return `${rule.recurrence_type} ${start}–${end}`;
  }
}
