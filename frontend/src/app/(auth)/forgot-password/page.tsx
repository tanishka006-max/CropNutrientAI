import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Forgot Password" };

export default function ForgotPasswordPage() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Reset password</h2>
        <p className="mt-1.5 text-sm text-gray-500">Enter your email and we&apos;ll send you a reset link</p>
      </div>
      <ForgotPasswordForm />
    </div>
  );
}
