import { Navigate, useLocation } from "react-router-dom";
import { getToken } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/api/types";

export function ProtectedRoute({
  role,
  children,
}: {
  role: UserRole;
  children: React.ReactNode;
}) {
  const { role: currentRole, isLoading } = useAuth();
  const location = useLocation();

  if (!getToken()) {
    return (
      <Navigate
        to={role === "doctor" ? "/doctor/login" : "/clinic/login"}
        state={{ from: location }}
        replace
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (currentRole !== role) {
    const redirect =
      currentRole === "doctor"
        ? "/doctor/dashboard"
        : currentRole === "clinic"
          ? "/clinic/dashboard"
          : "/";
    return <Navigate to={redirect} replace />;
  }

  return <>{children}</>;
}
