import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { calendarAccessApi } from "@/api/services";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  revoked: "bg-slate-100 text-slate-700",
};

export function MyCalendarAccessPage() {
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ["calendar-access", "clinic"],
    queryFn: calendarAccessApi.clinicList,
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Calendar access"
        description="Track requests to view other doctors' calendars."
        action={
          <Link to="/clinic/doctors">
            <Button variant="secondary">Browse doctors</Button>
          </Link>
        }
      />

      <Card>
        <CardBody>
          {isLoading ? (
            <p className="text-slate-500">Loading…</p>
          ) : requests.length === 0 ? (
            <p className="text-slate-500">
              No access requests yet. Request access from the doctors page.
            </p>
          ) : (
            <ul className="space-y-4">
              {requests.map((req) => (
                <li
                  key={req.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {req.doctor_name ??
                        `Doctor ${req.doctor_id.slice(0, 8)}…`}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(req.requested_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[req.status] ?? ""}`}
                  >
                    {req.status}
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
