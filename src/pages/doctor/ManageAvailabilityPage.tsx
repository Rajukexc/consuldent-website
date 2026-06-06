import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { availabilityApi } from "@/api/services";
import { ApiError } from "@/api/client";
import { describeAvailability, toApiTime } from "@/lib/utils";
import type { RecurrenceType } from "@/api/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

const schema = z.object({
  recurrence_type: z.enum(["daily", "weekly", "monthly", "yearly"]),
  day: z.coerce.number().min(0).max(31),
  month: z.coerce.number().min(1).max(12).optional().nullable(),
  start_time: z.string().min(1),
  end_time: z.string().min(1),
  slot_duration: z.coerce.number().min(5).default(30),
  buffer_minutes: z.coerce.number().min(0).default(0),
});

type FormData = z.infer<typeof schema>;

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function ManageAvailabilityPage() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ["availability"],
    queryFn: availabilityApi.list,
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      recurrence_type: "weekly",
      day: 0,
      slot_duration: 30,
      buffer_minutes: 0,
      start_time: "09:00",
      end_time: "17:00",
    },
  });

  const recurrenceType = watch("recurrence_type");

  const mutation = useMutation({
    mutationFn: availabilityApi.create,
    onSuccess: () => {
      setSuccess("Availability rule added.");
      setError(null);
      reset();
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
    onError: (e) =>
      setError(e instanceof ApiError ? e.message : "Failed to add rule"),
  });

  const onSubmit = (data: FormData) => {
    setSuccess(null);
    mutation.mutate({
      recurrence_type: data.recurrence_type as RecurrenceType,
      day: data.day,
      month: data.recurrence_type === "yearly" ? data.month ?? 1 : null,
      start_time: toApiTime(data.start_time),
      end_time: toApiTime(data.end_time),
      slot_duration: data.slot_duration,
      buffer_minutes: data.buffer_minutes,
    });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Manage availability"
        description="Clinics book into these green slots on their calendar — no phone calls needed."
      />

      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-4" onDismiss={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Card className="mb-8">
        <CardHeader title="Add rule" />
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-700">
                Recurrence
              </label>
              <select
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5"
                {...register("recurrence_type")}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>

            {recurrenceType === "weekly" && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Day of week
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5"
                  {...register("day")}
                >
                  {WEEKDAYS.map((d, i) => (
                    <option key={d} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(recurrenceType === "monthly" || recurrenceType === "yearly") && (
              <Input
                label="Day of month (1–31)"
                type="number"
                min={1}
                max={31}
                error={errors.day?.message}
                {...register("day")}
              />
            )}

            {recurrenceType === "yearly" && (
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Month
                </label>
                <select
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5"
                  {...register("month")}
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2000, i, 1).toLocaleString("default", {
                        month: "long",
                      })}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Start time" type="time" {...register("start_time")} />
              <Input label="End time" type="time" {...register("end_time")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Slot duration (min)"
                type="number"
                {...register("slot_duration")}
              />
              <Input
                label="Buffer (min)"
                type="number"
                hint="Gap between slots"
                {...register("buffer_minutes")}
              />
            </div>
            <Button type="submit" isLoading={mutation.isPending}>
              Add availability
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Current rules" />
        <CardBody>
          {isLoading ? (
            <p className="text-sm text-slate-500">Loading…</p>
          ) : rules.length === 0 ? (
            <p className="text-sm text-slate-500">No rules yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {rules.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="font-medium text-slate-800">
                    {describeAvailability(r)}
                  </span>
                  <span className="text-slate-500">
                    {r.slot_duration}min slots
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
