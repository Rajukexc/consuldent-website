import type { UserRole } from "@/api/types";

const doctorLegend = [
  { color: "#16a34a", label: "Available" },
  { color: "#dc2626", label: "Booked (unpaid)" },
  { color: "#f97316", label: "Paid" },
];

const clinicLegend = [
  { color: "#16a34a", label: "Available (primary)" },
  { color: "#10b981", label: "Available (other doctor)" },
  { color: "#1d4ed8", label: "Booked (primary)" },
  { color: "#059669", label: "Booked (other)" },
  { color: "#f97316", label: "Paid" },
];

export function CalendarLegend({ role }: { role: UserRole }) {
  const items = role === "doctor" ? doctorLegend : clinicLegend;
  return (
    <div className="flex flex-wrap gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2 text-xs text-slate-600">
          <span
            className="h-3 w-3 rounded-full shadow-sm"
            style={{ backgroundColor: item.color }}
          />
          {item.label}
        </div>
      ))}
      <span className="text-xs font-medium text-dental-700">
        · Click green “Available” to book — no phone call needed
      </span>
    </div>
  );
}
