import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar, CheckCircle2 } from "lucide-react";
import { appointmentsApi, calendarAccessApi } from "@/api/services";
import { getErrorMessage } from "@/lib/errors";
import { formatDate, formatTime, toApiTime } from "@/lib/utils";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

const schema = z.object({
  patient_name: z.string().min(1, "Patient name required"),
  date: z.string().min(1, "Date required"),
  time: z.string().min(1, "Time required"),
  doctor_id: z.string().optional(),
  is_paid: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export function BookAppointmentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  const defaultDate = searchParams.get("date") ?? "";
  const defaultTime = searchParams.get("time") ?? "";
  const fromCalendar = searchParams.get("from") === "calendar";
  const presetDoctorId = searchParams.get("doctor_id") ?? "";
  const presetDoctorName = searchParams.get("doctor_name") ?? "";

  const { data: doctors = [] } = useQuery({
    queryKey: ["calendar-access", "doctors"],
    queryFn: calendarAccessApi.clinicDoctors,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: defaultDate,
      time: defaultTime.length === 5 ? defaultTime : defaultTime.slice(0, 5),
      doctor_id: presetDoctorId,
      is_paid: false,
    },
  });

  const selectedDoctorId = watch("doctor_id");
  const selectedDoctor = doctors.find(
    (d) => d.id === (selectedDoctorId || presetDoctorId)
  );
  const doctorLabel =
    presetDoctorName ||
    selectedDoctor?.full_name ||
    selectedDoctor?.username ||
    doctors[0]?.full_name;

  const mutation = useMutation({
    mutationFn: appointmentsApi.clinicCreate,
    onSuccess: () => navigate("/clinic/dashboard"),
    onError: (e) => setError(getErrorMessage(e, "Booking failed")),
  });

  const onSubmit = (data: FormData) => {
    setError(null);
    mutation.mutate({
      patient_name: data.patient_name,
      date: data.date,
      time: toApiTime(data.time),
      is_paid: data.is_paid,
      doctor_id: data.doctor_id || presetDoctorId || null,
    });
  };

  const hasSlot = Boolean(defaultDate && defaultTime);

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <PageHeader
        title="Book appointment"
        description="Confirm a patient in an open slot from your doctor's schedule."
      />

      {!hasSlot && (
        <Alert variant="warning" className="mb-6">
          <p className="font-medium">Pick a time from the calendar first</p>
          <p className="mt-1">
            Booking is based on your doctor&apos;s published availability. Open
            the dashboard and click a <strong>green Available</strong> slot — no
            need to call the doctor.
          </p>
          <Link to="/clinic/dashboard" className="mt-3 inline-block">
            <Button size="sm" variant="secondary">
              <Calendar className="h-4 w-4" />
              Go to calendar
            </Button>
          </Link>
        </Alert>
      )}

      {hasSlot && fromCalendar && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-dental-200 bg-dental-50 px-4 py-3 text-sm">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-dental-600" />
          <div>
            <p className="font-medium text-slate-900">Open slot selected</p>
            <p className="text-slate-600">
              {doctorLabel && <span>Dr. {doctorLabel} · </span>}
              {formatDate(defaultDate)} at {formatTime(toApiTime(defaultTime))}
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardBody>
          {error && (
            <Alert variant="error" className="mb-4">
              {error}
            </Alert>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {doctors.length > 1 && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Doctor
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5"
                  {...register("doctor_id")}
                  defaultValue={presetDoctorId}
                >
                  <option value="">Primary doctor (default)</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.full_name || d.username}
                      {d.specialization ? ` — ${d.specialization}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <Input
              label="Patient name"
              placeholder="e.g. Riya Sharma"
              error={errors.patient_name?.message}
              {...register("patient_name")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Date"
                type="date"
                readOnly={fromCalendar && hasSlot}
                className={fromCalendar && hasSlot ? "bg-slate-50" : ""}
                error={errors.date?.message}
                {...register("date")}
              />
              <Input
                label="Time"
                type="time"
                readOnly={fromCalendar && hasSlot}
                className={fromCalendar && hasSlot ? "bg-slate-50" : ""}
                hint={
                  fromCalendar && hasSlot
                    ? "From doctor availability"
                    : "Prefer picking a green slot on the calendar"
                }
                error={errors.time?.message}
                {...register("time")}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-600"
                {...register("is_paid")}
              />
              Paid appointment
            </label>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                type="submit"
                isLoading={mutation.isPending}
                disabled={!hasSlot}
              >
                Confirm booking
              </Button>
              <Link to="/clinic/dashboard">
                <Button type="button" variant="outline">
                  Back to calendar
                </Button>
              </Link>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
