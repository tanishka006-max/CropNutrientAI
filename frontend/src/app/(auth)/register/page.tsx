import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create Account" };

export default function RegisterPage() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Create your account</h2>
        <p className="mt-1.5 text-sm text-gray-500">Join thousands of farmers and agronomists using AI-powered crop diagnostics</p>
      </div>
      <RegisterForm />
    </div>
  );
}
