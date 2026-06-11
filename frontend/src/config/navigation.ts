import type { UserRole } from "@/types/auth.types";

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  badge?: string;
  roles?: UserRole[];
  children?: NavItem[];
}

export const mainNavItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
  },
  {
    label: "Upload & Diagnose",
    href: "/upload",
    icon: "Upload",
  },
  {
    label: "Analysis History",
    href: "/history",
    icon: "History",
  },
  {
    label: "Reports",
    href: "/reports",
    icon: "FileText",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: "Settings",
  },
];

export const adminNavItems: NavItem[] = [
  {
    label: "Admin",
    href: "/admin",
    icon: "Shield",
    roles: ["admin"],
    children: [
      { label: "Overview", href: "/admin", icon: "BarChart3" },
      { label: "Users", href: "/admin/users", icon: "Users" },
      { label: "Analytics", href: "/admin/analytics", icon: "TrendingUp" },
      { label: "Model Monitoring", href: "/admin/models", icon: "Cpu" },
    ],
  },
];
