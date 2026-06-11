"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Thermometer, Droplets, Wind, Eye, Gauge,
  Sun, Cloud, CloudRain, CloudSnow, CloudLightning,
  MapPin, RefreshCw, TrendingUp, Leaf,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area,
} from "recharts";

// ── Mock Data ──────────────────────────────────────────────────────────────
const HOURLY = [
  { time: "6AM", temp: 22, humidity: 78, rain: 0   },
  { time: "8AM", temp: 25, humidity: 72, rain: 0   },
  { time: "10AM",temp: 28, humidity: 68, rain: 0   },
  { time: "12PM",temp: 31, humidity: 62, rain: 0.2 },
  { time: "2PM", temp: 33, humidity: 58, rain: 1.4 },
  { time: "4PM", temp: 31, humidity: 64, rain: 3.1 },
  { time: "6PM", temp: 28, humidity: 70, rain: 1.8 },
  { time: "8PM", temp: 25, humidity: 76, rain: 0.3 },
];

const WEEKLY = [
  { day: "Mon", high: 31, low: 21, rain: 0,   icon: "sun"   },
  { day: "Tue", high: 28, low: 20, rain: 12,  icon: "rain"  },
  { day: "Wed", high: 26, low: 19, rain: 8,   icon: "cloud" },
  { day: "Thu", high: 30, low: 22, rain: 0,   icon: "sun"   },
  { day: "Fri", high: 33, low: 23, rain: 0,   icon: "sun"   },
  { day: "Sat", high: 29, low: 20, rain: 5,   icon: "cloud" },
  { day: "Sun", high: 27, low: 19, rain: 18,  icon: "storm" },
];

const CROP_ADVISORY = [
  { crop: "Rice",  icon: "🌾", advice: "Ideal temperature for tillering. Maintain 5cm water level.", risk: "low"    },
  { crop: "Wheat", icon: "🌿", advice: "High humidity may increase rust fungal risk. Monitor closely.", risk: "medium" },
  { crop: "Maize", icon: "🌽", advice: "Rain forecasted — delay fertilizer application by 2 days.", risk: "medium"  },
];

const WeatherIcon = ({ type, size = "h-6 w-6" }: { type: string; size?: string }) => {
  const map: Record<string, React.ElementType> = {
    sun: Sun, cloud: Cloud, rain: CloudRain, snow: CloudSnow, storm: CloudLightning,
  };
  const Icon = map[type] ?? Sun;
  const colors: Record<string, string> = {
    sun: "text-amber-500", cloud: "text-gray-400", rain: "text-blue-500",
    snow: "text-sky-400", storm: "text-purple-500",
  };
  return <Icon className={`${size} ${colors[type]}`} />;
};

const riskBadge: Record<string, "success" | "warning" | "secondary"> = {
  low: "success", medium: "warning", high: "secondary",
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item      = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22,1,0.36,1] } } };

export default function WeatherPage() {
  const [activeTab, setActiveTab] = useState<"temp" | "humidity" | "rain">("temp");
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 1200); };

  return (
    <div className="space-y-6 pb-8">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Weather & Crop Advisory</h1>
          <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            Punjab, India · Updated just now
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh}
          className="self-start sm:self-auto flex items-center gap-2 rounded-xl border-gray-200">
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* ── Current Conditions ──────────────────────────────── */}
      <motion.div variants={container} initial="hidden" animate="show"
        className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Main weather card */}
        <motion.div variants={item} className="lg:col-span-1">
          <Card className="shadow-card bg-gradient-to-br from-primary-600 to-teal-600 text-white overflow-hidden relative">
            <div className="absolute inset-0 opacity-10">
              <Sun className="absolute top-4 right-4 h-32 w-32 text-white" />
            </div>
            <CardContent className="p-6 relative z-10">
              <p className="text-sm font-medium text-primary-100">Today · Partly Cloudy</p>
              <div className="flex items-end gap-3 mt-2">
                <p className="text-6xl font-bold">28°</p>
                <p className="text-2xl text-primary-200 mb-2">C</p>
              </div>
              <p className="text-sm text-primary-100 mt-1">Feels like 31°C · High 33° / Low 20°</p>
              <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/20">
                {[
                  { icon: Droplets, label: "Humidity", value: "68%" },
                  { icon: Wind,     label: "Wind",     value: "14 km/h" },
                  { icon: Eye,      label: "Visibility",value: "8 km" },
                ].map((s) => (
                  <div key={s.label} className="text-center">
                    <s.icon className="h-4 w-4 text-primary-200 mx-auto mb-1" />
                    <p className="text-xs text-primary-200">{s.label}</p>
                    <p className="text-sm font-semibold">{s.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Metric cards */}
        <motion.div variants={item} className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 h-full">
            {[
              { icon: Thermometer,  label: "Max Temp",    value: "33°C",   sub: "+2° vs yesterday", color: "text-orange-600", bg: "bg-orange-50" },
              { icon: Gauge,        label: "Pressure",    value: "1012 hPa",sub: "Normal",            color: "text-indigo-600", bg: "bg-indigo-50"  },
              { icon: CloudRain,    label: "Rainfall",    value: "6.8 mm",  sub: "Expected today",    color: "text-blue-600",   bg: "bg-blue-50"    },
              { icon: TrendingUp,   label: "UV Index",    value: "7",       sub: "High — use shade",  color: "text-amber-600",  bg: "bg-amber-50"   },
            ].map((m) => (
              <Card key={m.label} className="shadow-card hover:shadow-card-hover transition-shadow">
                <CardContent className="p-4">
                  <div className={`h-9 w-9 rounded-xl ${m.bg} flex items-center justify-center mb-3`}>
                    <m.icon className={`h-5 w-5 ${m.color}`} />
                  </div>
                  <p className="text-[10px] text-gray-400 font-medium">{m.label}</p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5">{m.value}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{m.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* ── Hourly Chart ────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-700">Today's Forecast</p>
              <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                {(["temp","humidity","rain"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`text-xs px-3 py-1.5 rounded-md transition-all font-medium capitalize ${
                      activeTab === t ? "bg-white text-primary-700 shadow-sm" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {t === "temp" ? "Temp" : t === "humidity" ? "Humidity" : "Rainfall"}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={HOURLY}>
                <defs>
                  <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2D7A4F" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2D7A4F" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: "1px solid #e5e7eb", fontSize: 12 }}
                  formatter={(v: number) => [
                    activeTab === "temp" ? `${v}°C` : activeTab === "humidity" ? `${v}%` : `${v} mm`,
                    activeTab === "temp" ? "Temperature" : activeTab === "humidity" ? "Humidity" : "Rainfall",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey={activeTab}
                  stroke="#2D7A4F"
                  strokeWidth={2}
                  fill="url(#wGrad)"
                  dot={{ fill: "#2D7A4F", r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* ── 7-Day Forecast + Crop Advisory ──────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <p className="text-sm font-semibold text-gray-700 mb-4">7-Day Forecast</p>
              <div className="space-y-2">
                {WEEKLY.map((d, i) => (
                  <div key={d.day}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${i === 0 ? "bg-primary-50 border border-primary-100" : "hover:bg-gray-50"}`}>
                    <p className={`text-xs font-semibold w-8 ${i === 0 ? "text-primary-700" : "text-gray-600"}`}>{d.day}</p>
                    <WeatherIcon type={d.icon} size="h-5 w-5" />
                    <div className="flex-1 flex items-center gap-2">
                      {d.rain > 0 && (
                        <span className="flex items-center gap-1 text-[10px] text-blue-500 font-medium">
                          <Droplets className="h-3 w-3" />{d.rain}mm
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-gray-900">{d.high}°</span>
                      <span className="text-gray-400">/</span>
                      <span className="text-gray-400">{d.low}°</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="shadow-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Leaf className="h-4 w-4 text-primary-600" />
                <p className="text-sm font-semibold text-gray-700">Crop-Specific Advisory</p>
              </div>
              <div className="space-y-3">
                {CROP_ADVISORY.map((c) => (
                  <div key={c.crop} className="flex gap-3 p-3.5 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                    <span className="text-2xl shrink-0">{c.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs font-semibold text-gray-800">{c.crop}</p>
                        <Badge variant={riskBadge[c.risk]} className="text-[9px] px-1.5 py-0.5">
                          {c.risk} risk
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{c.advice}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
