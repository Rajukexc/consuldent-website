import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-brand-50 text-brand-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  );

export function Header() {
  const { isLoggedIn, role, doctor, clinic, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName =
    role === "doctor"
      ? doctor?.full_name || doctor?.username
      : clinic?.name;

  const dashboardPath =
    role === "doctor" ? "/doctor/dashboard" : "/clinic/dashboard";

  const navItems =
    role === "doctor"
      ? [
          { to: "/doctor/dashboard", label: "Dashboard" },
          { to: "/doctor/appointments/new", label: "New appointment" },
          { to: "/doctor/availability", label: "Availability" },
          { to: "/doctor/calendar-access", label: "Access requests" },
        ]
      : role === "clinic"
        ? [
            { to: "/clinic/dashboard", label: "Dashboard" },
            { to: "/clinic/appointments/new", label: "Book" },
            { to: "/clinic/doctors", label: "Doctors" },
            { to: "/clinic/calendar-access", label: "My access" },
          ]
        : [];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to={isLoggedIn ? dashboardPath : "/"}
          className="flex items-center gap-2 font-display text-xl font-bold text-brand-700"
        >
          <span className="text-2xl" aria-hidden>
            🦷
          </span>
          CONSULDENT
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {isLoggedIn ? (
            <>
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} className={navLinkClass}>
                  {item.label}
                </NavLink>
              ))}
              {displayName && (
                <span className="ml-2 text-sm text-slate-500">
                  {displayName}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="ml-2 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <NavLink to="/doctor/login" className={navLinkClass}>
                Doctor login
              </NavLink>
              <NavLink to="/clinic/login" className={navLinkClass}>
                Clinic login
              </NavLink>
              <Link to="/doctor/register">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </nav>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <nav className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {isLoggedIn ? (
              <>
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={navLinkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    <LayoutDashboard className="mr-2 inline h-4 w-4" />
                    {item.label}
                  </NavLink>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="mt-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/doctor/login"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  Doctor login
                </NavLink>
                <NavLink
                  to="/clinic/login"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  Clinic login
                </NavLink>
                <Link
                  to="/doctor/register"
                  className="mt-2"
                  onClick={() => setMobileOpen(false)}
                >
                  <Button className="w-full">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
