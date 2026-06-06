import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authApi } from "@/api/services";
import { ApiError } from "@/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardBody } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";

const schema = z
  .object({
    name: z.string().optional(),
    email: z.string().email().optional(),
    address: z.string().optional(),
    pin: z.string().min(4).max(6),
    pin_confirm: z.string().min(4).max(6),
  })
  .refine((d) => d.pin === d.pin_confirm, {
    message: "PINs do not match",
    path: ["pin_confirm"],
  });

type FormData = z.infer<typeof schema>;

export function ClinicRegisterPage() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const { data: invite, isLoading, isError } = useQuery({
    queryKey: ["invite", token],
    queryFn: () => authApi.validateInvite(token!),
    enabled: Boolean(token),
    retry: false,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      authApi.clinicRegister(token!, {
        name: data.name ?? "",
        email: data.email ?? "",
        pin: data.pin,
        pin_confirm: data.pin_confirm,
        address: data.address,
      }),
    onSuccess: () => navigate("/clinic/login"),
    onError: (e) =>
      setError(e instanceof ApiError ? e.message : "Registration failed"),
  });

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <Alert variant="error">Invalid invite link.</Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (isError || !invite) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <Alert variant="error">Could not validate invite link.</Alert>
        <Link to="/clinic/login" className="mt-4 inline-block text-brand-600">
          Go to login
        </Link>
      </div>
    );
  }

  if (invite.used || invite.is_expired) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <Alert variant="error">
          {invite.used
            ? "This invite has already been used."
            : "This invite has expired (24h limit)."}
        </Alert>
        <Link to="/clinic/login" className="mt-4 inline-block text-brand-600">
          Go to login
        </Link>
      </div>
    );
  }

  const isPinReset = invite.is_pin_reset;

  return (
    <div className="mx-auto max-w-lg px-4 py-12 animate-slide-up">
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          {isPinReset ? "Reset your PIN" : "Register your clinic"}
        </h1>
        <p className="mt-2 text-slate-600">
          {isPinReset
            ? "Enter a new PIN for your clinic account."
            : "Complete registration using your doctor's invite."}
        </p>
      </div>

      <Card>
        <CardBody>
          {error && (
            <Alert variant="error" className="mb-4">
              {error}
            </Alert>
          )}
          <form
            onSubmit={handleSubmit((d) => mutation.mutate(d))}
            className="space-y-4"
          >
            {!isPinReset && (
              <>
                <Input
                  label="Clinic name"
                  error={errors.name?.message}
                  {...register("name", { required: !isPinReset })}
                />
                <Input
                  label="Email"
                  type="email"
                  error={errors.email?.message}
                  {...register("email", { required: !isPinReset })}
                />
                <Input label="Address" {...register("address")} />
              </>
            )}
            <Input
              label="PIN"
              type="password"
              inputMode="numeric"
              maxLength={6}
              hint="4–6 digits"
              error={errors.pin?.message}
              {...register("pin")}
            />
            <Input
              label="Confirm PIN"
              type="password"
              inputMode="numeric"
              maxLength={6}
              error={errors.pin_confirm?.message}
              {...register("pin_confirm")}
            />
            <Button type="submit" className="w-full" isLoading={mutation.isPending}>
              {isPinReset ? "Reset PIN" : "Register"}
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
