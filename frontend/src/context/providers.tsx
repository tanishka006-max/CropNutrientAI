"use client";

import { type ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./auth-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#1F2937",
            color: "#F9FAFB",
            borderRadius: "8px",
            fontSize: "14px",
          },
          success: { iconTheme: { primary: "#2D7A4F", secondary: "#fff" } },
          error: { iconTheme: { primary: "#EF4444", secondary: "#fff" } },
        }}
      />
    </AuthProvider>
  );
}
