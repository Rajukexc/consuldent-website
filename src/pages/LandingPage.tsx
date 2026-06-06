import { Link } from "react-router-dom";
import {
  Calendar,
  Shield,
  Users,
  ArrowRight,
  Stethoscope,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export function LandingPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-dental-50" />
      <div className="pointer-events-none absolute -right-32 top-20 h-96 w-96 rounded-full bg-brand-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-dental-200/40 blur-3xl" />

      <section className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center animate-slide-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-brand-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-dental-500 animate-pulse" />
            Dental appointment platform
          </span>
          <h1 className="mt-8 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Schedule smarter with{" "}
            <span className="bg-gradient-to-r from-brand-600 to-dental-600 bg-clip-text text-transparent">
              CONSULDENT
            </span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 sm:text-xl">
            Connect doctors and clinics with real-time calendars, availability
            slots, and seamless booking — built for modern dental practices.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/doctor/register">
              <Button size="lg" className="min-w-[200px]">
                <Stethoscope className="h-5 w-5" />
                I'm a doctor
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/clinic/login">
              <Button variant="secondary" size="lg" className="min-w-[200px]">
                <Building2 className="h-5 w-5" />
                Clinic login
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-24 grid gap-6 sm:grid-cols-3 animate-fade-in">
          {[
            {
              icon: Calendar,
              title: "Live calendars",
              desc: "FullCalendar views with color-coded availability, bookings, and paid visits.",
            },
            {
              icon: Users,
              title: "Clinic invites",
              desc: "Secure token-based onboarding and PIN login for partner clinics.",
            },
            {
              icon: Shield,
              title: "Role-based access",
              desc: "JWT authentication with separate doctor and clinic dashboards.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/60 bg-white/70 p-6 shadow-card backdrop-blur-sm transition hover:-translate-y-1 hover:shadow-glow"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-600">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display font-semibold text-slate-900">
                {title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
