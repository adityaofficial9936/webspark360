"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
    const res = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });

    if (res?.error) {
      setError("Invalid email or password.");
      return;
    }

    router.push("/portal");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] bg-surface p-8">
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-heading text-xl font-extrabold tracking-[-0.04em] text-ink"
          >
            <span>WebSpark360</span>
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
            />
          </Link>
          <span className="eyebrow mt-4 block">CLIENT PORTAL</span>
          <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Sign in to your account
          </h1>
          <p className="mt-1 text-sm text-muted">
            Access your client portal or admin dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-[18px] bg-paper p-3 text-sm font-medium text-danger">
              {error}
            </div>
          )}

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
              Email
            </label>
            <input
              type="email"
              {...register("email")}
              className="mt-1.5 h-11 w-full rounded-full bg-paper px-4 text-sm text-ink placeholder:text-muted/70 focus:ring-2 focus:ring-ink/15 focus:outline-none"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-danger">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="font-mono text-[11px] text-muted underline underline-offset-4 hover:text-ink"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              {...register("password")}
              className="mt-1.5 h-11 w-full rounded-full bg-paper px-4 text-sm text-ink placeholder:text-muted/70 focus:ring-2 focus:ring-ink/15 focus:outline-none"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-danger">
                {errors.password.message}
              </p>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-ink underline underline-offset-4 hover:opacity-75"
          >
            Register as a client
          </Link>
        </p>
      </div>
    </div>
  );
}
