import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/context/AuthContext";
import { Layout } from "@/components/layout/Layout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { getRole, isAuthenticated } from "@/api/client";
import { LandingPage } from "@/pages/LandingPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { DoctorLoginPage } from "@/pages/doctor/DoctorLoginPage";
import { DoctorRegisterPage } from "@/pages/doctor/DoctorRegisterPage";
import { DoctorDashboardPage } from "@/pages/doctor/DoctorDashboardPage";
import { CreateAppointmentPage } from "@/pages/doctor/CreateAppointmentPage";
import { ManageAvailabilityPage } from "@/pages/doctor/ManageAvailabilityPage";
import { ManageCalendarAccessPage } from "@/pages/doctor/ManageCalendarAccessPage";
import { ClinicLoginPage } from "@/pages/clinic/ClinicLoginPage";
import { ClinicRegisterPage } from "@/pages/clinic/ClinicRegisterPage";
import { ClinicDashboardPage } from "@/pages/clinic/ClinicDashboardPage";
import { BookAppointmentPage } from "@/pages/clinic/BookAppointmentPage";
import { BrowseDoctorsPage } from "@/pages/clinic/BrowseDoctorsPage";
import { MyCalendarAccessPage } from "@/pages/clinic/MyCalendarAccessPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function HomeRedirect() {
  if (!isAuthenticated()) return <LandingPage />;
  const role = getRole();
  if (role === "doctor") return <Navigate to="/doctor/dashboard" replace />;
  if (role === "clinic") return <Navigate to="/clinic/dashboard" replace />;
  return <LandingPage />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomeRedirect />} />
              <Route path="doctor/login" element={<DoctorLoginPage />} />
              <Route path="doctor/register" element={<DoctorRegisterPage />} />
              <Route
                path="doctor/dashboard"
                element={
                  <ProtectedRoute role="doctor">
                    <DoctorDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor/appointments/new"
                element={
                  <ProtectedRoute role="doctor">
                    <CreateAppointmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor/availability"
                element={
                  <ProtectedRoute role="doctor">
                    <ManageAvailabilityPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor/calendar-access"
                element={
                  <ProtectedRoute role="doctor">
                    <ManageCalendarAccessPage />
                  </ProtectedRoute>
                }
              />
              <Route path="clinic/login" element={<ClinicLoginPage />} />
              <Route path="register/:token" element={<ClinicRegisterPage />} />
              <Route
                path="clinic/dashboard"
                element={
                  <ProtectedRoute role="clinic">
                    <ClinicDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="clinic/appointments/new"
                element={
                  <ProtectedRoute role="clinic">
                    <BookAppointmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="clinic/doctors"
                element={
                  <ProtectedRoute role="clinic">
                    <BrowseDoctorsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="clinic/calendar-access"
                element={
                  <ProtectedRoute role="clinic">
                    <MyCalendarAccessPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
