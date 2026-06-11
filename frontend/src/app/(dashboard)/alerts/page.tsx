"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, AlertTriangle, Info, CheckCircle, X,
  Search, CheckCheck, Clock,
  Leaf, BrainCircuit, CloudRain, Bug, RefreshCw,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { predictionService } from "@/services/prediction.service";
import { getDeficiencyLabel } from "@/lib/utils";
import type { AnalysisResult } from "@/types/analysis.types";

// ── Types ──────────────────────────────────────────────────────────────────
type AlertSeverity = "critical" | "warning" | "info" | "success";
type AlertCategory = "diagnosis" | "weather" | "model" | "pest";

interface Alert {
  id: string;
  title: string;
  body: string;
  severity: AlertSeverity;
  category: AlertCategory;
  time: string;
  read: boolean;
  field?: string;
  analysisId?: string;
}

// ── Config ─────────────────────────────────────────────────────────────────
const severityConfig: Record<AlertSeverity, {
  icon: React.ElementType; color: string; bg: string; border: string;
  badge: "success" | "warning" | "secondary" | "info"; label: string;
}> = {
  critical: { icon: AlertTriangle, color: "text-red-600",     bg: "bg-red-50",     border: "border-red-200",     badge: "secondary", label: "Critical" },
  warning:  { icon: AlertTriangle, color: "text-amber-600",   bg: "bg-amber-50",   border: "border-amber-200",   badge: "warning",   label: "Warning"  },
  info:     { icon: Info,          color: "text-blue-600",    bg: "bg-blue-50",    border: "border-blue-200",    badge: "info",      label: "Info"     },
  success:  { icon: CheckCircle,   color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", badge: "success",   label: "Resolved" },
};

const categoryConfig: Record<AlertCategory, { icon: React.ElementType; label: string }> = {
  diagnosis: { icon: Leaf,         label: "Diagnosis" },
  weather:   { icon: CloudRain,    label: "Weather"   },
  model:     { icon: BrainCircuit, label: "AI Model"  },
  pest:      { icon: Bug,          label: "Pest Risk" },
};

const CATEGORY_FILTERS = ["all", "diagnosis", "weather", "model", "pest"] as const;
const SEVERITY_FILTERS = ["all", "critical", "warning", "info", "success"] as const;

// ── Helpers ────────────────────────────────────────────────────────────────

function timeAgo(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)   return "just now";
  if (mins < 60)  return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)   return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function severityFromAnalysis(a: AnalysisResult): AlertSeverity {
  if (a.severity === "severe")   return "critical";
  if (a.severity === "moderate") return "warning";
  if (a.primaryPrediction?.toLowerCase().includes("healthy")) return "success";
  return "info";
}

function buildAlertBody(a: AnalysisResult): string {
  const defLabel = getDeficiencyLabel(a.primaryPrediction as never);
  const conf     = Math.round((a.confidence ?? 0) * 100);
  const rec      = a.recommendations?.[0];

  if (a.primaryPrediction?.toLowerCase().includes("healthy")) {
    return `${a.cropType} crop appears healthy with ${conf}% confidence. Continue regular maintenance.`;
  }

  if (a.lowConfidenceWarning) {
    return `Analysis returned ${conf}% confidence for ${defLabel} — below threshold. Agronomist review recommended.`;
  }

  const treatment = rec
    ? `Apply ${rec.name} at ${rec.dosage} kg/ha via ${rec.applicationMethod ?? "field application"}.`
    : "See full analysis for treatment recommendations.";

  return `${a.cropType} crop diagnosed with ${defLabel} (${conf}% confidence). ${treatment}`;
}

function buildAlertTitle(a: AnalysisResult): string {
  const defLabel = getDeficiencyLabel(a.primaryPrediction as never);
  if (a.lowConfidenceWarning) return `Low Confidence Prediction — ${defLabel}`;
  if (a.primaryPrediction?.toLowerCase().includes("healthy")) return `Crop Healthy — ${a.cropType}`;
  if (a.severity === "severe")   return `Critical: ${defLabel} Detected`;
  if (a.severity === "moderate") return `${defLabel} Confirmed`;
  return `${defLabel} — Analysis Complete`;
}

function analysisToAlert(a: AnalysisResult, index: number): Alert {
  return {
    id: `real-${a.id}`,
    title: buildAlertTitle(a),
    body: buildAlertBody(a),
    severity: severityFromAnalysis(a),
    category: "diagnosis",
    time: timeAgo(a.createdAt),
    read: index > 2,           // first 3 real alerts start as unread
    analysisId: a.id,
    field: a.location ?? undefined,
  };
}

// Static non-diagnosis alerts that are always useful
const STATIC_ALERTS: Alert[] = [
  {
    id: "static-weather-1",
    severity: "warning",
    category: "weather",
    title: "Heavy Rainfall Expected Tomorrow",
    body: "18mm rain forecast. Delay fertilizer application and check field drainage.",
    time: "1h ago",
    read: true,
  },
  {
    id: "static-model-1",
    severity: "info",
    category: "model",
    title: "AI Model Active — ResNet50 v2.1.0",
    body: "Model is running normally. Improved accuracy for iron and zinc deficiency detection.",
    time: "2h ago",
    read: true,
  },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

// ── Component ──────────────────────────────────────────────────────────────
export default function AlertsPage() {
  const [alerts, setAlerts]         = useState<Alert[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [catFilter, setCat]         = useState<string>("all");
  const [sevFilter, setSev]         = useState<string>("all");
  const [showUnread, setShowUnread] = useState(false);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const res  = await predictionService.getAnalysisHistory({ page: 1, limit: 20 });
      const real = (res.data ?? [])
        .filter(a => a.status === "completed")
        .map((a, i) => analysisToAlert(a, i));

      // Merge: real diagnosis alerts first, then static
      setAlerts([...real, ...STATIC_ALERTS]);
    } catch {
      // If API fails, show only static alerts
      setAlerts(STATIC_ALERTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadAlerts(); }, []);

  const unread = alerts.filter(a => !a.read).length;

  const filtered = alerts.filter(a => {
    const q           = search.toLowerCase();
    const matchSearch = !q || a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q);
    const matchCat    = catFilter === "all" || a.category === catFilter;
    const matchSev    = sevFilter === "all" || a.severity === sevFilter;
    const matchRead   = !showUnread || !a.read;
    return matchSearch && matchCat && matchSev && matchRead;
  });

  const markAllRead = () => setAlerts(prev => prev.map(a => ({ ...a, read: true })));
  const dismiss     = (id: string) => setAlerts(prev => prev.filter(a => a.id !== id));
  const markRead    = (id: string) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  const criticalCount = alerts.filter(a => a.severity === "critical" && !a.read).length;

  return (
    <div className="space-y-6 pb-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900">Alerts & Notifications</h1>
            {unread > 0 && (
              <span className="h-6 min-w-6 px-1.5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
                {unread}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-0.5">
            {loading ? "Loading…" : `${unread} unread · ${alerts.length} total alerts`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => void loadAlerts()} className="gap-1.5 text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={markAllRead} className="flex items-center gap-2 rounded-xl border-gray-200 text-xs">
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </Button>
        </div>
      </div>

      {/* Critical banner */}
      <AnimatePresence>
        {criticalCount > 0 && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
              <p className="text-sm font-medium text-red-800">
                {criticalCount} critical alert{criticalCount > 1 ? "s" : ""} require immediate attention
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters */}
      <Card className="shadow-card">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search alerts…"
                className="w-full h-9 rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-200 focus:border-primary-300 focus:bg-white transition-all"
              />
            </div>

            <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto shrink-0">
              {CATEGORY_FILTERS.map(f => {
                const cfg = f !== "all" ? categoryConfig[f as AlertCategory] : null;
                return (
                  <button key={f} onClick={() => setCat(f)}
                    className={cn(
                      "flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all",
                      catFilter === f ? "bg-white text-primary-700 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    )}>
                    {cfg && <cfg.icon className="h-3 w-3" />}
                    {f === "all" ? "All" : cfg?.label}
                  </button>
                );
              })}
            </div>

            <select
              value={sevFilter}
              onChange={e => setSev(e.target.value)}
              className="text-xs border border-gray-200 rounded-xl px-3 py-2 text-gray-600 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-200 shrink-0"
            >
              {SEVERITY_FILTERS.map(s => (
                <option key={s} value={s}>
                  {s === "all" ? "All severities" : s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowUnread(v => !v)}
              className={cn(
                "flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl border font-medium transition-all shrink-0",
                showUnread
                  ? "bg-primary-50 border-primary-300 text-primary-700"
                  : "border-gray-200 text-gray-500 hover:border-gray-300"
              )}
            >
              <Bell className="h-3.5 w-3.5" />
              Unread only
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Alert list */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="h-8 w-8 mx-auto border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 mt-3">Loading alerts from your diagnoses…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <CheckCircle className="h-12 w-12 text-emerald-400 mb-3" />
          <p className="text-sm font-semibold text-gray-700">No alerts match your filters</p>
          <p className="text-xs text-gray-400 mt-1">Try adjusting your search or filter criteria</p>
        </div>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((alert) => {
              const sc      = severityConfig[alert.severity];
              const cc      = categoryConfig[alert.category];
              const SevIcon = sc.icon;
              const CatIcon = cc.icon;

              return (
                <motion.div
                  key={alert.id}
                  variants={item}
                  layout
                  exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
                >
                  <div
                    onClick={() => markRead(alert.id)}
                    className={cn(
                      "flex gap-4 p-4 rounded-2xl border cursor-pointer group transition-all duration-150",
                      !alert.read
                        ? `${sc.bg} ${sc.border} hover:shadow-card`
                        : "bg-white border-gray-100 hover:bg-gray-50 hover:border-gray-200"
                    )}
                  >
                    <div className={cn(
                      "h-9 w-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5",
                      !alert.read ? "bg-white shadow-sm" : "bg-gray-100"
                    )}>
                      <SevIcon className={cn("h-4 w-4", alert.read ? "text-gray-400" : sc.color)} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className={cn(
                          "text-sm font-semibold leading-tight",
                          alert.read ? "text-gray-700" : "text-gray-900"
                        )}>
                          {alert.title}
                        </p>
                        {!alert.read && <span className="h-2 w-2 rounded-full bg-primary-500 shrink-0" />}
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{alert.body}</p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <Badge variant={sc.badge} className="text-[9px] px-1.5 py-0.5">{sc.label}</Badge>
                        <span className="flex items-center gap-1 text-[10px] text-gray-400">
                          <CatIcon className="h-3 w-3" /> {cc.label}
                        </span>
                        {alert.field && <span className="text-[10px] text-gray-400">· {alert.field}</span>}
                        {alert.analysisId && (
                          <a
                            href={`/analysis/${alert.analysisId}`}
                            onClick={e => e.stopPropagation()}
                            className="text-[10px] text-primary-600 hover:underline"
                          >
                            View analysis →
                          </a>
                        )}
                        <span className="flex items-center gap-1 text-[10px] text-gray-400 ml-auto">
                          <Clock className="h-3 w-3" /> {alert.time}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={e => { e.stopPropagation(); dismiss(alert.id); }}
                      className="self-start p-1 rounded-lg opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                      aria-label="Dismiss alert"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {filtered.length > 0 && (
        <p className="text-center text-xs text-gray-400 pt-2">
          Showing {filtered.length} of {alerts.length} alerts
        </p>
      )}
    </div>
  );
}