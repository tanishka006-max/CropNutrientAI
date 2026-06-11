"use client";
import { cn } from "@/lib/utils";
import { type ReactNode } from "react";

interface SectionTitleProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function SectionTitle({ title, description, action, className, size = "md" }: SectionTitleProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div>
        <h2
          className={cn(
            "font-semibold text-gray-900",
            size === "sm" && "text-sm",
            size === "md" && "text-base",
            size === "lg" && "text-xl"
          )}
        >
          {title}
        </h2>
        {description && <p className="mt-0.5 text-sm text-gray-500">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
