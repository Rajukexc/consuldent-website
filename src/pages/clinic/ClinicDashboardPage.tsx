import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CalendarPlus, PhoneOff, Users } from "lucide-react";
import { slotFromDate } from "@/lib/utils";
import { InfoBanner } from "@/components/ui/InfoBanner";
import { useAuth } from "@/context/AuthContext";
import { calendarApi, appointmentsApi } from "@/api/services";
import { formatDate, formatTime } from "@/lib/utils";
import { AppointmentCalendar } from "@/components/calendar/AppointmentCalendar";
import { CalendarLegend } from "@/components/calendar/CalendarLegend";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function ClinicDashboardPage() {
  const { clinic } = useAuth();
  const navigate = useNavigate();
  const [range, setRange] = useState<{ start: string; end: string } | null>(
    null
  );

  const { data: events = [], isLoading: calLoading } = useQuery({
    queryKey: ["calendar", "clinic", range?.start, range?.end],
    queryFn: () => calendarApi.clinic(range?.start, range?.end),
    enabled: Boolean(range),
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ["appointments", "clinic"],
    queryFn: appointmentsApi.clinicList,
  });

  const upcoming = appointments
    .filter((a) => new Date(a.date) >= new Date(new Date().toDateString()))
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title={clinic?.name ?? "Clinic dashboard"}
        description="Book patients into open slots on your doctor's calendar — no phone calls."
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/clinic/appointments/new">
              <Button>
                <CalendarPlus className="h-4 w-4" />
                Book appointment
              </Button>
            </Link>
            <Link to="/clinic/doctors">
              <Button variant="secondary">
                <Users className="h-4 w-4" />
                Doctors
              </Button>
            </Link>
          </div>
        }
      />

      <InfoBanner
        className="mb-6"
        icon={<PhoneOff className="h-6 w-6" />}
        title="Schedule without calling the doctor"
      >
        <p>
          Green blocks are times your doctor is available. Click one, enter the
          patient name, and the appointment is confirmed instantly on both
          calendars.
        </p>
        <p className="mt-2 font-medium text-dental-700">
          Tip: Use week or day view to see exact open slots.
        </p>
      </InfoBanner>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title="Upcoming" description="Next appointments" />
          <CardBody className="space-y-3 pt-0">
            {upcoming.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming appointments.</p>
            ) : (
              upcoming.map((a) => (
                <div
                  key={a.id}
                  className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2"
                >
                  <p className="font-medium text-slate-800">{a.patient_name}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(a.date)} · {formatTime(a.time)}
                    {a.is_paid && (
                      <span className="ml-2 text-orange-600">Paid</span>
                    )}
                  </p>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <div className="lg:col-span-2">
          <CalendarLegend role="clinic" />
        </div>
      </div>

      <div className="mt-4">
        {calLoading && !events.length ? (
          <div className="flex h-96 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          </div>
        ) : (
          <AppointmentCalendar
            events={events}
            bookingMode="clinic"
            onDatesChange={(start, end) => setRange({ start, end })}
            onSlotClick={(date, meta) => {
              if (!meta.isAvailable) return;
              const { date: d, time } = slotFromDate(date);
              const params = new URLSearchParams({
                date: d,
                time: time.slice(0, 5),
                from: "calendar",
              });
              if (meta.doctorId) params.set("doctor_id", meta.doctorId);
              if (meta.doctorName) params.set("doctor_name", meta.doctorName);
              navigate(`/clinic/appointments/new?${params}`);
            }}
          />
        )}
      </div>
    </div>
  );
}
