import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, Ban } from "lucide-react";
import { calendarAccessApi } from "@/api/services";
import { ApiError } from "@/api/client";
import type { CalendarAccessAction } from "@/api/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  revoked: "bg-slate-100 text-slate-700",
};

export function ManageCalendarAccessPage() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["calendar-access", "doctor"],
    queryFn: calendarAccessApi.doctorList,
  });

  const actionMutation = useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: string;
      action: CalendarAccessAction;
    }) => calendarAccessApi.doctorAction(id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar-access"] });
    },
    onError: (e) =>
      setError(e instanceof ApiError ? e.message : "Action failed"),
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Calendar access requests"
        description="Approve or reject clinics requesting to view your calendar."
      />

      {error && (
        <Alert variant="error" className="mb-4" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Card>
        <CardBody>
          {isLoading ? (
            <p className="text-slate-500">Loading…</p>
          ) : requests.length === 0 ? (
            <p className="text-slate-500">No access requests yet.</p>
          ) : (
            <ul className="space-y-4">
              {requests.map((req) => (
                <li
                  key={req.id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {req.clinic_name ?? `Clinic ${req.clinic_id.slice(0, 8)}`}
                    </p>
                    <p className="text-xs text-slate-500">
                      Requested{" "}
                      {new Date(req.requested_at).toLocaleDateString()}
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[req.status] ?? ""}`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {req.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() =>
                            actionMutation.mutate({
                              id: req.id,
                              action: "approve",
                            })
                          }
                          isLoading={actionMutation.isPending}
                        >
                          <Check className="h-4 w-4" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() =>
                            actionMutation.mutate({
                              id: req.id,
                              action: "reject",
                            })
                          }
                        >
                          <X className="h-4 w-4" />
                          Reject
                        </Button>
                      </>
                    )}
                    {req.status === "approved" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          actionMutation.mutate({
                            id: req.id,
                            action: "revoke",
                          })
                        }
                      >
                        <Ban className="h-4 w-4" />
                        Revoke
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
