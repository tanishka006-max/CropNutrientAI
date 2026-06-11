"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Leaf, Droplets, Zap, FlaskConical, ThermometerSun,
  TrendingUp, TrendingDown, Minus, MapPin, RefreshCw,
  AlertTriangle, CheckCircle, Info,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Cell,
} from "recharts";

// ── Mock Data ──────────────────────────────────────────────────────────────
const SOIL_PARAMS = [
  { label: "Nitrogen (N)",    value: 68,  unit: "kg/ha", status: "low",    icon: Zap,          color: "text-amber-600",  bg: "bg-amber-50",  trend: "down" },
  { label: "Phosphorus (P)",  value: 84,  unit: "kg/ha", status: "good",   icon: FlaskConical, color: "text-emerald-600",bg: "bg-emerald-50",trend: "up"   },
  { label: "Potassium (K)",   value: 92,  unit: "kg/ha", status: "good",   icon: Leaf,         color: "text-teal-600",   bg: "bg-teal-50",   trend: "stable"},
  { label: "pH Level",        value: 6.8, unit: "",       status: "good",   icon: ThermometerSun,color:"text-indigo-600",bg:"bg-indigo-50",  trend: "stable"},
  { label: "Moisture",        value: 42,  unit: "%",      status: "good",   icon: Droplets,     color: "text-blue-600",   bg: "bg-blue-50",   trend: "up"   },
  { label: "Organic Matter",  value: 2.1, unit: "%",      status: "low",    icon: Leaf,         color: "text-orange-600", bg: "bg-orange-50", trend: "down" },
];

const RADAR_DATA = [
  { subject: "Nitrogen",    A: 68  },
  { subject: "Phosphorus",  A: 84  },
  { subject: "Potassium",   A: 92  },
  { subject: "pH",          A: 75  },
  { subject: "Moisture",    A: 42  },
  { subject: "Organic",     A: 52  },
];

const FIELD_DATA = [
  { field: "Field A", score: 78, crop: "Rice",  status: "good"    },
  { field: "Field B", score: 54, crop: "Wheat", status: "warning" },
  { field: "Field C", score: 89, crop: "Maize", status: "good"    },
  { field: "Field D", score: 41, crop: "Rice",  status: "critical"},
  { field: "Field E", score: 66, crop: "Wheat", status: "warning" },
];

const RECOMMENDATIONS = [
  { type: "critical", icon: AlertTriangle, color: "text-red-600",   bg: "bg-red-50",   border: "border-red-200",   title: "Low Nitrogen Alert", desc: "Apply 40 kg/ha urea in Field D within 7 days to prevent yield loss." },
  { type: "warning",  icon: Info,          color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-200", title: "Organic Matter Depleting", desc: "Add compost or green manure to maintain soil organic matter above 3%." },
  { type: "success",  icon: CheckCircle,   color: "text-emerald-600",bg: "bg-emerald-50",border: "border-emerald-200",title: "Phosphorus Levels Optimal", desc: "Phosphorus is well-balanced. No amendments needed for next 30 days." },
];

const statusConfig: Record<string, { label: string; variant: "success" | "warning" | "secondary" }> = {
  good:     { label: "Optimal",  variant: "success"   },
  low:      { label: "Low",      variant: "warning"   },
  critical: { label: "Critical", variant: "secondary" },
  warning:  { label: "Warning",  variant: "warning"   },
};

const TrendIcon = ({ trend }: { trend: string }) =>
  trend === "up"     ? <TrendingUp   className="h-3.5 w-3.5 text-emerald-500" /> :
  trend === "down"   ? <TrendingDown className="h-3.5 w-3.5 text-red-500"     /> :
                       <Minus         className="h-3.5 w-3.5 text-gray-400"     />;

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item      = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22,1,0.36,1] } } };

export default function SoilHealthPage() {
  const [selectedField, setSelectedField] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  const overallScore = 71;

  return (
    <div className="space-y-6 pb-8">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Soil Health Monitor</h1>
          <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            Punjab, India · Last updated 2 hours ago
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          className="self-start sm:self-auto flex items-center gap-2 rounded-xl border-gray-200"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh Data
        </Button>
      </div>

      {/* ── Overall Score + Radar ───────────────────────────── */}
      <motion.div variants={container} initial="hidden" animate="show"
        className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Score card */}
        <motion.div variants={item}>
          <Card className="h-full shadow-card">
            <CardContent className="p-6 flex flex-col items-center justify-center h-full gap-4">
              <p className="text-sm font-medium text-gray-500">Overall Soil Health Score</p>
              <div className="relative flex items-center justify-center">
                <svg width="140" height="140" viewBox="0 0 140 140">
                  <circle cx="70" cy="70" r="58" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                  <circle
                    cx="70" cy="70" r="58"
                    fill="none"
                    stroke="#2D7A4F"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${(overallScore / 100) * 364} 364`}
                    strokeDashoffset="91"
                    style={{ transition: "stroke-dasharray 1s ease" }}
                  />
                </svg>
                <div className="absolute text-center">
                  <p className="text-3xl font-bold text-gray-900">{overallScore}</p>
                  <p className="text-xs text-gray-400">/ 100</p>
                </div>
              </div>
              <Badge variant="warning" className="px-3 py-1 text-xs font-semibold">
                Moderate — Needs Attention
              </Badge>
              <p className="text-xs text-gray-400 text-center">
                2 parameters below optimal threshold
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Radar chart */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="shadow-card h-full">
            <CardContent className="p-6">
              <p className="text-sm font-semibold text-gray-700 mb-4">Nutrient Profile Radar</p>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={RADAR_DATA}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#6b7280" }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: "#9ca3af" }} />
                  <Radar name="Soil" dataKey="A" stroke="#2D7A4F" fill="#2D7A4F" fillOpacity={0.18} strokeWidth={2} />
                  <Tooltip
                    contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }}
                    formatter={(v: number) => [`${v}`, "Score"]}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* ── Parameter Cards ─────────────────────────────────── */}
      <motion.div variants={container} initial="hidden" animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {SOIL_PARAMS.map((p) => {
          const Icon = p.icon;
          return (
            <motion.div key={p.label} variants={item}>
              <Card className="shadow-card hover:shadow-card-hover transition-shadow">
                <CardContent className="p-4 space-y-2">
                  <div className={`h-8 w-8 rounded-lg ${p.bg} flex items-center justify-center`}>
                    <Icon className={`h-4 w-4 ${p.color}`} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-medium leading-tight">{p.label}</p>
                    <p className="text-lg font-bold text-gray-900 leading-tight">
                      {p.value}<span className="text-xs text-gray-400 font-normal ml-0.5">{p.unit}</span>
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <Badge variant={statusConfig[p.status].variant} className="text-[9px] px-1.5 py-0.5">
                      {statusConfig[p.status].label}
                    </Badge>
                    <TrendIcon trend={p.trend} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ── Field Comparison + Recommendations ──────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Field scores bar chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-gray-700">Field Health Scores</p>
                <select
                  value={selectedField}
                  onChange={e => setSelectedField(e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-600 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-200"
                >
                  <option value="all">All Fields</option>
                  {FIELD_DATA.map(f => <option key={f.field} value={f.field}>{f.field}</option>)}
                </select>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={FIELD_DATA} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                  <XAxis dataKey="field" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }}
                    formatter={(v: number) => [`${v}/100`, "Health Score"]}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                    {FIELD_DATA.map((f) => (
                      <Cell
                        key={f.field}
                        fill={f.score >= 75 ? "#2D7A4F" : f.score >= 55 ? "#F59E0B" : "#EF4444"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex items-center gap-4 mt-3 justify-center">
                {[["#2D7A4F","Optimal (≥75)"],["#F59E0B","Warning (55-74)"],["#EF4444","Critical (<55)"]].map(([color,label]) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
                    <span className="text-[10px] text-gray-500">{label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recommendations */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <p className="text-sm font-semibold text-gray-700 mb-4">AI Recommendations</p>
              <div className="space-y-3">
                {RECOMMENDATIONS.map((r) => {
                  const Icon = r.icon;
                  return (
                    <div
                      key={r.title}
                      className={`flex gap-3 p-3 rounded-xl border ${r.bg} ${r.border}`}
                    >
                      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${r.color}`} />
                      <div>
                        <p className={`text-xs font-semibold ${r.color}`}>{r.title}</p>
                        <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{r.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
