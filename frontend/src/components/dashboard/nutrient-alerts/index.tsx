"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, TrendingUp, Info, X, Zap } from "lucide-react";
import { useState } from "react";

const ALERTS = [
  {
    id: 1,
    type: "critical",
    icon: AlertTriangle,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    dot: "bg-red-400",
    title: "Zinc Deficiency Spike",
    message: "Maharashtra — 38% increase in zinc deficiency cases this week. Immediate intervention recommended.",
    time: "2 min ago",
  },
  {
    id: 2,
    type: "warning",
    icon: TrendingUp,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-400",
    title: "Nitrogen Trend Rising",
    message: "Punjab showing 15% more N-deficient diagnoses than last month. Pre-sowing check advised.",
    time: "18 min ago",
  },
  {
    id: 3,
    type: "info",
    icon: Info,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-400",
    title: "Model Update Ready",
    message: "ResNet50 v2.1 is ready — improved iron deficiency accuracy by 4.2%. Update in Settings.",
    time: "1 hr ago",
  },
];

export function NutrientAlerts() {
  const [dismissed, setDismissed] = useState<number[]>([]);
  const visible = ALERTS.filter((a) => !dismissed.includes(a.id));
  if (visible.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <Zap className="h-3.5 w-3.5 text-amber-500" />
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Live Alerts</p>
      </div>
      <AnimatePresence mode="popLayout">
        {visible.map((alert) => {
          const Icon = alert.icon;
          return (
            <motion.div
              key={alert.id}
              layout
              initial={{ opacity: 0, x: -16, height: 0 }}
              animate={{ opacity: 1, x: 0, height: "auto" }}
              exit={{ opacity: 0, x: 16, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={`flex items-start gap-3 p-3.5 rounded-2xl border ${alert.bg} ${alert.border}`}
            >
              <div className="relative mt-0.5 flex-shrink-0">
                <Icon className={`h-4 w-4 ${alert.color}`} />
                <span className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full ${alert.dot} live-dot`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-xs font-bold ${alert.color}`}>{alert.title}</span>
                  <span className="text-[10px] text-gray-400">{alert.time}</span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">{alert.message}</p>
              </div>
              <button
                onClick={() => setDismissed((d) => [...d, alert.id])}
                className="flex-shrink-0 mt-0.5 p-1 rounded-lg hover:bg-white/60 transition-colors"
              >
                <X className="h-3 w-3 text-gray-400" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
