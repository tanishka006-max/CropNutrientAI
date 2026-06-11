"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { useAuth } from "@/hooks/use-auth";

export function LoginForm() {
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  // FIX: Wrap login in explicit async handler so react-hook-form
  // awaits completion before re-enabling the button.
  // Previously: handleSubmit(login) — login was called but its
  // Promise was never awaited, causing the form to finish instantly
  // and navigation to race with state updates → needed 2-3 clicks.
  const onSubmit = async (data: LoginInput) => {
    setSubmitError(null);
    try {
      await login(data);
    } catch (err: any) {
      // Surface server/auth errors below the form instead of silently failing
      setSubmitError(err?.message ?? "Sign in failed. Please try again.");
    }
  };

  const busy = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        leftIcon={<Mail className="h-4 w-4" />}
        error={errors.email?.message}
        {...register("email")}
      />
      <Input
        label="Password"
        type={showPassword ? "text" : "password"}
        placeholder="Enter your password"
        leftIcon={<Lock className="h-4 w-4" />}
        rightIcon={
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="hover:text-gray-600"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        }
        error={errors.password?.message}
        {...register("password")}
      />

      {/* Auth / server error */}
      {submitError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 border border-red-200">
          {submitError}
        </p>
      )}

      <div className="flex justify-end">
        <Link
          href="/forgot-password"
          className="text-xs text-primary-600 hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        type="submit"
        className="w-full"
        size="lg"
        // FIX: disable while any async work is running so double-clicks
        // cannot fire a second login request
        disabled={busy}
        isLoading={busy}
      >
        Sign In
      </Button>

      <p className="text-center text-sm text-gray-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="text-primary-600 font-medium hover:underline"
        >
          Create account
        </Link>
      </p>
    </form>
  );
}