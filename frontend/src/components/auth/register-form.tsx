"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, User, Phone, MapPin } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { useAuth } from "@/hooks/use-auth";

const ROLES = [
  { value: "farmer", label: "Farmer" },
  { value: "agronomist", label: "Agronomist" },
  { value: "extension_officer", label: "Extension Officer" },
  { value: "researcher", label: "Researcher" },
];

export function RegisterForm() {
  const { register: registerAuth, isLoading } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { preferredLanguage: "en", role: "farmer" },
  });

  return (
    <form onSubmit={handleSubmit(registerAuth)} className="space-y-4">
      <Input
        label="Full Name"
        placeholder="Your full name"
        leftIcon={<User className="h-4 w-4" />}
        error={errors.name?.message}
        {...register("name")}
      />
      <Input
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        leftIcon={<Mail className="h-4 w-4" />}
        error={errors.email?.message}
        {...register("email")}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Password"
          type="password"
          placeholder="Min. 8 characters"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register("password")}
        />
        <Input
          label="Confirm Password"
          type="password"
          placeholder="Repeat password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>
      <div>
        <label className="text-sm font-medium text-gray-700 block mb-1.5">Role</label>
        <select
          {...register("role")}
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-600"
        >
          {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        {errors.role && <p className="text-xs text-red-500 mt-1">{errors.role.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Phone (optional)"
          type="tel"
          placeholder="10-digit mobile"
          leftIcon={<Phone className="h-4 w-4" />}
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="Location (optional)"
          placeholder="City / State"
          leftIcon={<MapPin className="h-4 w-4" />}
          {...register("location")}
        />
      </div>
      <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
        Create Account
      </Button>
      <p className="text-center text-sm text-gray-500">
        Already have an account?{" "}
        <Link href="/login" className="text-primary-600 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
