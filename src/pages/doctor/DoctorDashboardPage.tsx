import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Copy,
  Check,
  Link2,
  CalendarPlus,
  Clock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { calendarApi, clinicsApi } from "@/api/services";
import { registerUrl, slotFromDate } from "@/lib/utils";
import { AppointmentCalendar } from "@/components/calendar/AppointmentCalendar";
import { CalendarLegend } from "@/components/calendar/CalendarLegend";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

export function DoctorDashboardPage() {
  const { doctor } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [range, setRange] = useState<{ start: string; end: string } | null>(
    null
  );
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [inviteMessage, setInviteMessage] = useState<string | null>(null);

  const { data: events = [], isLoading: calLoading } = useQuery({
    queryKey: ["calendar", "doctor", range?.start, range?.end],
    queryFn: () =>
      calendarApi.doctor(range?.start, range?.end),
    enabled: Boolean(range),
  });

  const { data: invites = [] } = useQuery({
    queryKey: ["clinics", "invites"],
    queryFn: clinicsApi.listInvites,
  });

  const { data: clinics = [] } = useQuery({
    queryKey: ["clinics"],
    queryFn: clinicsApi.list,
  });

  const createInvite = useMutation({
    mutationFn: (clinicId?: string) => clinicsApi.createInvite(clinicId),
    onSuccess: (invite) => {
      const url = registerUrl(invite.token);
      setInviteMessage(
        invite.is_pin_reset
          ? `PIN reset link for clinic: ${url}`
          : `Invite created! Share: ${url}`
      );
      queryClient.invalidateQueries({ queryKey: ["clinics", "invites"] });
    },
  });

  const copyLink = async (token: string) => {
    await navigator.clipboard.writeText(registerUrl(token));
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader
        title={`Welcome, ${doctor?.full_name || doctor?.username}`}
        description="Manage your schedule, clinics, and appointments."
        action={
          <div className="flex flex-wrap gap-2">
            <Link to="/doctor/appointments/new">
              <Button>
                <CalendarPlus className="h-4 w-4" />
                New appointment
              </Button>
            </Link>
            <Link to="/doctor/availability">
              <Button variant="secondary">
                <Clock className="h-4 w-4" />
                Availability
              </Button>
            </Link>
          </div>
        }
      />

      {inviteMessage && (
        <Alert
          variant="success"
          className="mb-6"
          onDismiss={() => setInviteMessage(null)}
        >
          {inviteMessage}
        </Alert>
      )}

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader
            title="Clinics"
            description={`${clinics.length} registered`}
            action={
              <Button
                size="sm"
                onClick={() => createInvite.mutate(undefined)}
                isLoading={createInvite.isPending}
              >
                <Plus className="h-4 w-4" />
                Invite
              </Button>
            }
          />
          <CardBody className="max-h-48 space-y-2 overflow-y-auto pt-0">
            {clinics.length === 0 ? (
              <p className="text-sm text-slate-500">
                No clinics yet. Generate an invite link.
              </p>
            ) : (
              clinics.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-800">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => createInvite.mutate(c.id)}
                    isLoading={createInvite.isPending}
                    title="Generate PIN reset link"
                  >
                    Reset PIN
                  </Button>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Active invites" description="Expire after 24h" />
          <CardBody className="max-h-48 space-y-2 overflow-y-auto pt-0">
            {invites.length === 0 ? (
              <p className="text-sm text-slate-500">No active invites.</p>
            ) : (
              invites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2"
                >
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Link2 className="h-4 w-4 shrink-0" />
                    <span className="truncate font-mono text-xs">
                      {inv.token.slice(0, 8)}…
                    </span>
                    {inv.is_pin_reset && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">
                        PIN reset
                      </span>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => copyLink(inv.token)}
                  >
                    {copiedToken === inv.token ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <CalendarLegend role="doctor" />
      <div className="mt-4">
        {calLoading && !events.length ? (
          <div className="flex h-96 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          </div>
        ) : (
          <AppointmentCalendar
            events={events}
            onDatesChange={(start, end) => setRange({ start, end })}
            onSlotClick={(date) => {
              const { date: d, time } = slotFromDate(date);
              navigate(
                `/doctor/appointments/new?date=${d}&time=${time.slice(0, 5)}`
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
