"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Leaf } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background text-center p-8">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-50">
        <Leaf className="h-10 w-10 text-primary-400" />
      </div>
      <div>
        <h1 className="text-5xl font-bold text-gray-900">404</h1>
        <h2 className="mt-2 text-xl font-semibold text-gray-700">Page Not Found</h2>
        <p className="mt-2 text-sm text-gray-500">The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
      </div>
      <Button asChild>
        <Link href="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  );
}
