import type { ReactNode } from "react";
import { AuthLayoutClient } from "@/components/auth/auth-layout-client";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthLayoutClient>{children}</AuthLayoutClient>;
}
