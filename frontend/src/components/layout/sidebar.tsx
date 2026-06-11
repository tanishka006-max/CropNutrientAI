"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Upload, History, FileText, Settings,
  Shield, BarChart3, Users, TrendingUp, Cpu,
  ChevronLeft, Leaf, LogOut, ChevronDown,
  FlaskConical, Bell, CloudSun, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useThemeStore } from "@/store/theme-store";
import { useAuthStore } from "@/store/auth-store";
import { useState } from "react";

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard, Upload, History, FileText, Settings,
  Shield, BarChart3, Users, TrendingUp, Cpu,
  FlaskConical, Bell, CloudSun, Zap,
};

interface NavItem { label: string; href: string; icon: string; badge?: string; children?: NavItem[] }

const mainNav: NavItem[] = [
  { label: "Dashboard",         href: "/dashboard", icon: "LayoutDashboard" },
  { label: "Upload & Diagnose", href: "/upload",    icon: "Upload"          },
  { label: "History",           href: "/history",   icon: "History"         },
  { label: "Reports",           href: "/reports",   icon: "FileText"        },
  { label: "Settings",          href: "/settings",  icon: "Settings"        },
];

const toolsNav: NavItem[] = [
  { label: "Soil Health", href: "/soil-health",    icon: "FlaskConical" },
  { label: "Weather",     href: "/weather",         icon: "CloudSun"     },
  { label: "Analytics",   href: "/admin/analytics", icon: "TrendingUp"   },
  { label: "Alerts",      href: "/alerts",          icon: "Bell", badge: "3" },
];

const adminNav: NavItem[] = [
  {
    label: "Admin", href: "/admin", icon: "Shield",
    children: [
      { label: "Overview",      href: "/admin",           icon: "BarChart3"  },
      { label: "Users",         href: "/admin/users",     icon: "Users"      },
      { label: "Analytics",     href: "/admin/analytics", icon: "TrendingUp" },
      { label: "Model Monitor", href: "/admin/models",    icon: "Cpu"        },
    ],
  },
];

function NavLink({ item, collapsed, depth = 0 }: { item: NavItem; collapsed: boolean; depth?: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const Icon = iconMap[item.icon];
  const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
  const hasChildren = !!item.children?.length;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => setOpen(v => !v)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all",
            "text-gray-500 hover:bg-primary-50/70 hover:text-primary-700",
            isActive && "bg-primary-50 text-primary-700",
          )}
        >
          {Icon && <Icon className="h-4 w-4 shrink-0" />}
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              <ChevronDown className={cn("h-3 w-3 transition-transform duration-200", open && "rotate-180")} />
            </>
          )}
        </button>
        <AnimatePresence>
          {open && !collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden pl-4 mt-1 space-y-0.5"
            >
              {item.children!.map(child => (
                <NavLink key={child.href} item={child} collapsed={false} depth={1} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <Link href={item.href}>
      <motion.div
        whileHover={{ x: 2 }}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
          "text-gray-500 hover:bg-primary-50/70 hover:text-primary-700",
          isActive && "bg-primary-50 text-primary-700 font-semibold shadow-sm",
          depth > 0 && "text-xs py-2",
        )}
      >
        {Icon && (
          <div className={cn(
            "flex items-center justify-center rounded-lg shrink-0",
            depth === 0 ? "h-7 w-7" : "h-6 w-6",
            isActive ? "bg-primary-100" : "bg-transparent",
          )}>
            <Icon className={depth === 0 ? "h-4 w-4" : "h-3.5 w-3.5"} />
          </div>
        )}
        {!collapsed && <span className="flex-1">{item.label}</span>}
        {item.badge && !collapsed && (
          <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {item.badge}
          </span>
        )}
      </motion.div>
    </Link>
  );
}

export function Sidebar() {
  const router = useRouter();
  const { sidebarCollapsed, toggleSidebar } = useThemeStore();
  const { user, logout } = useAuthStore(s => ({ user: s.user, logout: s.logout }));
  const isAdmin = user?.role === "admin";

  // ✅ Logout: clear auth then redirect to landing page "/"
  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 68 : 244 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed left-0 top-0 h-full z-40 flex flex-col bg-white border-r border-gray-100 overflow-hidden"
      style={{ boxShadow: "2px 0 12px rgba(0,0,0,0.05)" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100 min-h-[64px]">
        <motion.div
          whileHover={{ rotate: 15 }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-teal-500 shadow-md"
        >
          <Leaf style={{ height: 18, width: 18 }} className="text-white" />
        </motion.div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <p className="text-sm font-bold text-gray-900 leading-tight">CropNutrient</p>
              <p className="text-[10px] text-gray-400 font-medium">AI Platform v2.1</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-0.5">
        {!sidebarCollapsed && (
          <p className="px-3 mb-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-300">Main</p>
        )}
        {mainNav.map(item => <NavLink key={item.href} item={item} collapsed={sidebarCollapsed} />)}

        <div className="my-3 flex items-center gap-2">
          <div className="flex-1 border-t border-gray-100" />
          {!sidebarCollapsed && (
            <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300">Tools</span>
          )}
          <div className="flex-1 border-t border-gray-100" />
        </div>
        {toolsNav.map(item => <NavLink key={item.href} item={item} collapsed={sidebarCollapsed} />)}

        {isAdmin && (
          <>
            <div className="my-3 flex items-center gap-2">
              <div className="flex-1 border-t border-gray-100" />
              {!sidebarCollapsed && (
                <span className="text-[9px] font-bold uppercase tracking-widest text-gray-300">Admin</span>
              )}
              <div className="flex-1 border-t border-gray-100" />
            </div>
            {adminNav.map(item => <NavLink key={item.href} item={item} collapsed={sidebarCollapsed} />)}
          </>
        )}
      </nav>

      {/* User + logout + collapse */}
      <div className="border-t border-gray-100 p-3 space-y-2">
        <AnimatePresence>
          {!sidebarCollapsed && user && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2.5 px-2 py-2 rounded-xl bg-gray-50"
            >
              <div className="relative h-8 w-8 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-400 border-2 border-white live-dot" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">{user.name}</p>
                <p className="text-[10px] text-gray-400 capitalize">{user.role.replace("_", " ")}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ✅ Sign Out → redirects to landing page "/" */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-gray-400 hover:text-red-600 hover:bg-red-50 w-full transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span className="text-xs">Sign Out</span>}
        </button>

        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-full p-2 rounded-xl text-gray-300 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft className={cn(
            "h-4 w-4 transition-transform duration-300",
            sidebarCollapsed && "rotate-180",
          )} />
        </button>
      </div>
    </motion.aside>
  );
}