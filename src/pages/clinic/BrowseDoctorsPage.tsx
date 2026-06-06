import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus, Stethoscope } from "lucide-react";
import { calendarAccessApi } from "@/api/services";
import { ApiError } from "@/api/client";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

export function BrowseDoctorsPage() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [doctorIdToRequest, setDoctorIdToRequest] = useState("");

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ["calendar-access", "doctors"],
    queryFn: calendarAccessApi.clinicDoctors,
  });

  const { data: accessList = [] } = useQuery({
    queryKey: ["calendar-access", "clinic"],
    queryFn: calendarAccessApi.clinicList,
  });

  const requestMutation = useMutation({
    mutationFn: (doctorId: string) =>
      calendarAccessApi.clinicRequest(doctorId),
    onSuccess: () => {
      setSuccess("Access request sent.");
      setDoctorIdToRequest("");
      queryClient.invalidateQueries({ queryKey: ["calendar-access"] });
    },
    onError: (e) =>
      setError(e instanceof ApiError ? e.message : "Request failed"),
  });

  const statusByDoctor = new Map(
    accessList.map((a) => [a.doctor_id, a.status])
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Your doctors"
        description="Primary doctor and doctors who approved calendar access."
      />

      {error && (
        <Alert variant="error" className="mb-4" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert
          variant="success"
          className="mb-4"
          onDismiss={() => setSuccess(null)}
        >
          {success}
        </Alert>
      )}

      <Card className="mb-8">
        <CardBody>
          {isLoading ? (
            <p className="text-slate-500">Loading…</p>
          ) : doctors.length === 0 ? (
            <p className="text-slate-500">No doctors available.</p>
          ) : (
            <ul className="space-y-4">
              {doctors.map((d, i) => {
                const status = statusByDoctor.get(d.id);
                const isPrimary = i === 0;
                return (
                  <li
                    key={d.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                        <Stethoscope className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {d.full_name || d.username}
                          {isPrimary && (
                            <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">
                              Primary
                            </span>
                          )}
                        </p>
                        {d.specialization && (
                          <p className="text-sm text-slate-500">
                            {d.specialization}
                          </p>
                        )}
                        {status && (
                          <p className="mt-1 text-xs capitalize text-slate-500">
                            Access: {status}
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <h3 className="font-display font-semibold text-slate-900">
            Request calendar access
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Enter a doctor ID to request access (provided by your network).
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              placeholder="Doctor ID"
              value={doctorIdToRequest}
              onChange={(e) => setDoctorIdToRequest(e.target.value)}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <Button
              onClick={() => {
                if (doctorIdToRequest.trim()) {
                  setError(null);
                  requestMutation.mutate(doctorIdToRequest.trim());
                }
              }}
              isLoading={requestMutation.isPending}
              disabled={!doctorIdToRequest.trim()}
            >
              <UserPlus className="h-4 w-4" />
              Request access
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
