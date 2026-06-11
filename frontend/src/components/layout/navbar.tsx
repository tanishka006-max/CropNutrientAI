"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Search, Globe, ChevronDown, Check, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown";
import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";
import { LANGUAGES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Link from "next/link";

const NOTIFS = [
  { id: 1, title: "Analysis Complete", body: "Rice leaf #CNA-009 diagnosed — 93% confidence", time: "2m", read: false, icon: "🌾" },
  { id: 2, title: "Expert Review Needed", body: "3 diagnoses awaiting agronomist validation",    time: "1h", read: false, icon: "👨‍🌾" },
  { id: 3, title: "Model Updated",        body: "ResNet50 v2.1.1 deployed successfully",         time: "3h", read: true,  icon: "🤖" },
  { id: 4, title: "Weekly Report Ready",  body: "Your weekly crop health summary is ready",       time: "1d", read: true,  icon: "📊" },
];

export function Navbar() {
  const { user } = useAuthStore();
  const { language, setLanguage, sidebarCollapsed } = useThemeStore();
  const [search, setSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = NOTIFS.filter(n => !n.read).length;

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-30 flex h-16 items-center gap-4 bg-white/95 backdrop-blur-md px-6 transition-all duration-250",
        "border-b border-gray-100",
        sidebarCollapsed ? "left-[68px]" : "left-[244px]"
      )}
      style={{ boxShadow: "0 1px 0 rgba(0,0,0,0.06)" }}
    >
      {/* Search */}
      <motion.div className="flex-1 max-w-md" animate={{ scale: searchFocused ? 1.01 : 1 }}>
        <div className="relative">
          <Search className={cn("absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors", searchFocused ? "text-primary-500" : "text-gray-400")} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Search diagnoses, crops, reports…"
            className={cn(
              "w-full h-9 rounded-xl border bg-gray-50 pl-9 pr-4 text-sm transition-all duration-200",
              "placeholder:text-gray-400 focus:outline-none",
              searchFocused
                ? "border-primary-400 bg-white ring-2 ring-primary-100 text-gray-900"
                : "border-gray-200 text-gray-700"
            )}
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </motion.div>

      {/* AI badge */}
      <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-primary-50 border border-primary-100 px-3 py-1.5">
        <Sparkles className="h-3 w-3 text-primary-500" />
        <span className="text-xs font-semibold text-primary-700">AI Active</span>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Language */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="rounded-xl text-gray-500 hover:bg-gray-100">
              <Globe className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel>Language</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {LANGUAGES.map(lang => (
              <DropdownMenuItem key={lang.code} onClick={() => setLanguage(lang.code as typeof language)} className="justify-between">
                <span>{lang.nativeLabel}</span>
                {language === lang.code && <Check className="h-3 w-3 text-primary-600" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <DropdownMenu open={notifOpen} onOpenChange={setNotifOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" className="relative rounded-xl text-gray-500 hover:bg-gray-100">
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center"
                >
                  {unread}
                </motion.span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100">
              <span className="text-sm font-semibold text-gray-900">Notifications</span>
              <span className="text-xs text-primary-600 font-medium cursor-pointer hover:underline">Mark all read</span>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {NOTIFS.map((n, i) => (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={cn("flex items-start gap-3 px-3 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50", !n.read && "bg-primary-50/40")}
                >
                  <span className="text-xl shrink-0 mt-0.5">{n.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <p className={cn("text-xs font-semibold", !n.read ? "text-primary-800" : "text-gray-700")}>{n.title}</p>
                      <span className="text-[10px] text-gray-400 shrink-0 ml-2">{n.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.body}</p>
                  </div>
                  {!n.read && <span className="mt-1.5 h-2 w-2 rounded-full bg-primary-500 shrink-0" />}
                </motion.div>
              ))}
            </div>
            <div className="px-3 py-2 text-center border-t border-gray-100">
              <Link href="/history" className="text-xs text-primary-600 font-medium hover:underline">
                View all notifications
              </Link>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <motion.button
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 hover:bg-gray-100 transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center shadow-sm">
                <span className="text-xs font-bold text-white">
                  {user?.name?.charAt(0).toUpperCase() ?? "U"}
                </span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-gray-800 leading-tight">{user?.name ?? "User"}</p>
                <p className="text-[10px] text-gray-400 capitalize">{user?.role?.replace("_", " ")}</p>
              </div>
              <ChevronDown className="h-3 w-3 text-gray-400" />
            </motion.button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-3 py-2 border-b border-gray-100">
              <p className="text-xs font-semibold text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
            <DropdownMenuItem asChild><Link href="/settings">⚙️ Settings</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/history">📊 My Diagnoses</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/reports">📄 Reports</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-500 focus:text-red-600 focus:bg-red-50">
              🚪 Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
