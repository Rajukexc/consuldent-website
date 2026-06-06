import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/context/AuthContext";
import { getErrorMessage } from "@/lib/errors";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

const schema = z.object({
  username: z.string().min(3, "Min 3 characters"),
  password: z.string().min(6, "Min 6 characters"),
  email: z.string().email().optional().or(z.literal("")),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  specialization: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function DoctorRegisterPage() {
  const { registerDoctor } = useAuth();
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
      await registerDoctor({
        username: data.username,
        password: data.password,
        email: data.email || undefined,
        first_name: data.first_name,
        last_name: data.last_name,
        specialization: data.specialization,
      });
    } catch (e) {
      setError(getErrorMessage(e, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12 animate-slide-up">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Register as doctor
        </h1>
        <p className="mt-2 text-slate-600">
          Start managing clinics and appointments today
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
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="First name"
                {...register("first_name")}
              />
              <Input
                label="Last name"
                {...register("last_name")}
              />
            </div>
            <Input
              label="Username"
              error={errors.username?.message}
              {...register("username")}
            />
            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Specialization"
              placeholder="e.g. Orthodontics"
              {...register("specialization")}
            />
            <Input
              label="Password"
              type="password"
              error={errors.password?.message}
              {...register("password")}
            />
            <Button type="submit" className="w-full" isLoading={loading}>
              Create account
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-600">
            Already registered?{" "}
            <Link
              to="/doctor/login"
              className="font-semibold text-brand-600 hover:text-brand-700"
            >
              Sign in
            </Link>
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
