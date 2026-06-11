"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Users, Target, ClipboardList,
  Upload, ArrowRight, Zap, TrendingUp, Leaf,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { StatCard } from "@/components/dashboard/stat-card";
import { AnalyticsChart } from "@/components/dashboard/analytics-chart";
import { RecentAnalysis } from "@/components/dashboard/recent-analysis";
import { CropHealthChart } from "@/components/dashboard/crop-health-chart";
import { AiMetrics } from "@/components/dashboard/ai-metrics";
import { NutrientAlerts } from "@/components/dashboard/nutrient-alerts";
import { CropHealthScore } from "@/components/dashboard/crop-health-score";
import { SoilHealthPanel } from "@/components/dashboard/soil-health-panel";
import { SeasonalCalendar } from "@/components/dashboard/seasonal-calendar";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const STATS = [
  { title: "Total Diagnoses", value: "12,847", numericValue: 12847, change: 12.4,  icon: Activity,     iconColor: "text-emerald-600", iconBg: "bg-emerald-50", accent: "#2D7A4F" },
  { title: "Model Accuracy",  value: "92.4%",  description: "ResNet50 v2.1 · Updated 3 days ago", icon: Target, iconColor: "text-teal-600", iconBg: "bg-teal-50", accent: "#3A9E8F" },
  { title: "Active Users",    value: "3,291",  numericValue: 3291,  change: 8.1,   icon: Users,        iconColor: "text-indigo-600", iconBg: "bg-indigo-50", accent: "#6366F1" },
  { title: "Pending Reviews", value: "47",     numericValue: 47,    description: "Awaiting agronomist validation", icon: ClipboardList, iconColor: "text-amber-600", iconBg: "bg-amber-50", accent: "#F59E0B" },
  { title: "Avg Confidence",  value: "87.4%",  description: "Last 7 days · All models", icon: Zap, iconColor: "text-purple-600", iconBg: "bg-purple-50", accent: "#8B5CF6" },
  { title: "Deficiencies",    value: "2,841",  numericValue: 2841,  change: -2.1,  icon: TrendingUp,   iconColor: "text-rose-600", iconBg: "bg-rose-50", accent: "#F43F5E" },
];

const QUICK_ACTIONS = [
  { label: "New Diagnosis", icon: Upload,     href: "/upload",  color: "bg-primary-600 hover:bg-primary-700 text-white" },
  { label: "View History",  icon: Activity,   href: "/history", color: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200" },
  { label: "Reports",       icon: TrendingUp, href: "/reports", color: "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200" },
];

const CROP_WEEK = [
  { name: "Rice",  value: 42, color: "#2D7A4F" },
  { name: "Wheat", value: 31, color: "#3A9E8F" },
  { name: "Maize", value: 27, color: "#6366F1" },
];

const DEFICIENCY_ALERTS = [
  { state: "Punjab",      deficiency: "Nitrogen",  count: 312, severity: "high"   },
  { state: "Haryana",     deficiency: "Zinc",      count: 187, severity: "medium" },
  { state: "Maharashtra", deficiency: "Iron",      count: 143, severity: "medium" },
  { state: "UP",          deficiency: "Potassium", count: 98,  severity: "low"    },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [greeting, setGreeting] = useState("Good morning");
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    const h = new Date().getHours();
    if (h >= 12 && h < 17) setGreeting("Good afternoon");
    else if (h >= 17) setGreeting("Good evening");
    const t = setTimeout(() => setShowWelcome(false), 4000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="space-y-5 pb-8">

      {/* Welcome Toast */}
      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 z-50 flex items-center gap-3 rounded-2xl bg-primary-600 px-5 py-3.5 text-white shadow-xl"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
              <Leaf className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold">
                {greeting}, {user?.name?.split(" ")[0] ?? "there"}! 👋
              </p>
              <p className="text-xs text-white/70">Welcome to CropNutrient AI</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting},{" "}
            <span className="text-primary-600">{user?.name?.split(" ")[0] ?? "Farmer"}</span>{" "}
            🌿
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            AI-powered crop nutrient monitoring · Real-time insights
          </p>
        </div>
        <div className="flex gap-2">
          {QUICK_ACTIONS.map(({ label, icon: Icon, href, color }) => (
            <Link key={href} href={href}>
              <button
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${color}`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            </Link>
          ))}
        </div>
      </div>

      {/* ── 6 Stat Cards ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6">
        {STATS.map((stat, i) => (
          <StatCard key={stat.title} {...stat} index={i} />
        ))}
      </div>

      {/* ── Nutrient Alerts ── */}
      <NutrientAlerts />

      {/* ── AI Alert Banner ── */}
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-5 py-4 flex items-center gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100">
          <Zap className="h-5 w-5 text-amber-600" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-amber-800">
            🌾 Seasonal Alert: High Nitrogen deficiency risk in North India
          </p>
          <p className="text-xs text-amber-600 mt-0.5">
            47 new cases reported in Punjab &amp; Haryana this week. Early intervention recommended.
          </p>
        </div>
        <Link href="/history">
          <Button
            variant="outline"
            size="sm"
            className="border-amber-300 text-amber-700 hover:bg-amber-100 shrink-0 gap-1"
          >
            View Cases <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnalyticsChart />
        </div>
        <div>
          <CropHealthChart />
        </div>
      </div>

      {/* ── Crop Health + Soil Health ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <CropHealthScore />
        <SoilHealthPanel />
      </div>

      {/* ── Recent Analysis + AI Metrics ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentAnalysis />
        </div>
        <div>
          <AiMetrics />
        </div>
      </div>

      {/* ── Regional Alerts + Seasonal Calendar + Crop Week ── */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

        {/* Regional Deficiency Alerts */}
        <div
          className="rounded-2xl bg-white border border-gray-100 p-5"
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Regional Deficiency Alerts</h3>
              <p className="text-xs text-gray-400 mt-0.5">Top affected states this week</p>
            </div>
            <MapPin className="h-4 w-4 text-gray-400" />
          </div>
          <div className="space-y-3">
            {DEFICIENCY_ALERTS.map(({ state, deficiency, count, severity }) => (
              <div key={state} className="flex items-center gap-3">
                <div className={`h-2 w-2 rounded-full shrink-0 ${
                  severity === "high" ? "bg-red-400" : severity === "medium" ? "bg-amber-400" : "bg-green-400"
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700">{state} — {deficiency}</span>
                    <span className="text-xs text-gray-400">{count} cases</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        severity === "high" ? "bg-red-400" : severity === "medium" ? "bg-amber-400" : "bg-green-400"
                      }`}
                      style={{ width: `${(count / 312) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Seasonal Calendar */}
        <SeasonalCalendar />

        {/* This Week by Crop */}
        <div
          className="rounded-2xl bg-white border border-gray-100 p-5"
          style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
        >
          <h3 className="text-sm font-semibold text-gray-900 mb-3">This Week by Crop</h3>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={CROP_WEEK} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px", fontSize: "12px", color: "#F9FAFB" }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {CROP_WEEK.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>
    </div>
  );
}