import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { appointmentsApi, clinicsApi } from "@/api/services";
import { getErrorMessage } from "@/lib/errors";
import { toApiTime } from "@/lib/utils";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

const schema = z.object({
  clinic_id: z.string().min(1, "Select a clinic"),
  patient_name: z.string().min(1, "Patient name required"),
  date: z.string().min(1, "Date required"),
  time: z.string().min(1, "Time required"),
  is_paid: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

export function CreateAppointmentPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  const { data: clinics = [] } = useQuery({
    queryKey: ["clinics"],
    queryFn: clinicsApi.list,
  });

  const defaultDate = searchParams.get("date") ?? "";
  const defaultTime = searchParams.get("time") ?? "";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: defaultDate,
      time: defaultTime.length === 5 ? defaultTime : defaultTime.slice(0, 5),
      is_paid: false,
    },
  });

  const mutation = useMutation({
    mutationFn: appointmentsApi.doctorCreate,
    onSuccess: () => navigate("/doctor/dashboard"),
    onError: (e) =>
      setError(getErrorMessage(e, "Failed to create")),
  });

  const onSubmit = (data: FormData) => {
    setError(null);
    mutation.mutate({
      clinic_id: data.clinic_id,
      patient_name: data.patient_name,
      date: data.date,
      time: toApiTime(data.time),
      is_paid: data.is_paid,
    });
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
      <PageHeader
        title="New appointment"
        description="Book a slot for one of your clinics."
      />

      <Card>
        <CardBody>
          {error && (
            <Alert variant="error" className="mb-4">
              {error}
            </Alert>
          )}
          {clinics.length === 0 ? (
            <Alert variant="warning">
              No clinics registered.{" "}
              <Link to="/doctor/dashboard" className="font-semibold underline">
                Generate an invite
              </Link>{" "}
              first.
            </Alert>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Clinic
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  {...register("clinic_id")}
                >
                  <option value="">Select clinic…</option>
                  {clinics.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.clinic_id && (
                  <p className="text-xs text-red-600">
                    {errors.clinic_id.message}
                  </p>
                )}
              </div>
              <Input
                label="Patient name"
                error={errors.patient_name?.message}
                {...register("patient_name")}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Date"
                  type="date"
                  error={errors.date?.message}
                  {...register("date")}
                />
                <Input
                  label="Time"
                  type="time"
                  error={errors.time?.message}
                  {...register("time")}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  {...register("is_paid")}
                />
                Paid appointment (orange on calendar)
              </label>
              <div className="flex gap-3 pt-2">
                <Button type="submit" isLoading={mutation.isPending}>
                  Create appointment
                </Button>
                <Link to="/doctor/dashboard">
                  <Button type="button" variant="outline">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
