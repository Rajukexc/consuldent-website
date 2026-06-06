import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, Link2, Stethoscope } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/lib/errors";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

const schema = z.object({
  email: z.string().email("Valid email required"),
  pin: z.string().min(4, "PIN must be 4–6 digits").max(6),
});

type FormData = z.infer<typeof schema>;

export function ClinicLoginPage() {
  const { loginClinic } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setError(null);
    setLoading(true);
    try {
      await loginClinic(data);
    } catch (e) {
      setError(getErrorMessage(e, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 animate-slide-up">
      <div className="mb-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-dental-100 text-dental-600">
          <Building2 className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
          Clinic login
        </h1>
        <p className="mt-2 text-slate-600">
          Book patients into your doctor&apos;s open calendar slots — no calls
          required
        </p>
      </div>

      <Card>
        <CardBody>
          {error && (
            <Alert variant="error" className="mb-4">
              {error}
            </Alert>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="PIN"
              type="password"
              inputMode="numeric"
              maxLength={6}
              hint="4–6 digit PIN from your doctor"
              error={errors.pin?.message}
              {...register("pin")}
            />
            <Button type="submit" className="w-full" isLoading={loading}>
              Sign in
            </Button>
          </form>
        </CardBody>
      </Card>

      <Card className="mt-6 border-dental-200 bg-dental-50/50">
        <CardBody>
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900">
            <Link2 className="h-5 w-5 text-dental-600" />
            New clinic? You need an invite link
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Clinics cannot sign up without a link from their doctor. The link
            looks like{" "}
            <code className="rounded bg-white px-1 py-0.5 text-xs">
              /register/abc-123-...
            </code>
          </p>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-slate-700">
            <li>Ask your doctor to open their dashboard and click <strong>Invite</strong>.</li>
            <li>They copy the link and send it to you (valid for 24 hours).</li>
            <li>Open that link in your browser and complete registration.</li>
            <li>Return here and sign in with your email and PIN.</li>
          </ol>
          <p className="mt-4 text-sm font-medium text-slate-700">
            Testing on your own? Create a doctor account first, then generate the
            invite:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/doctor/register">
              <Button size="sm" variant="secondary">
                <Stethoscope className="h-4 w-4" />
                Register as doctor
              </Button>
            </Link>
            <Link to="/doctor/login">
              <Button size="sm" variant="outline">
                Doctor login → Invite
              </Button>
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
