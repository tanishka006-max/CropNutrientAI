"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";

const WEEKLY = [
  { date: "Mon", diagnoses: 24, reviewed: 18, pending: 6 },
  { date: "Tue", diagnoses: 31, reviewed: 26, pending: 5 },
  { date: "Wed", diagnoses: 28, reviewed: 22, pending: 6 },
  { date: "Thu", diagnoses: 42, reviewed: 35, pending: 7 },
  { date: "Fri", diagnoses: 38, reviewed: 30, pending: 8 },
  { date: "Sat", diagnoses: 19, reviewed: 15, pending: 4 },
  { date: "Sun", diagnoses: 15, reviewed: 12, pending: 3 },
];

const MONTHLY = [
  { date: "Jan", diagnoses: 420, reviewed: 310, pending: 110 },
  { date: "Feb", diagnoses: 580, reviewed: 440, pending: 140 },
  { date: "Mar", diagnoses: 750, reviewed: 580, pending: 170 },
  { date: "Apr", diagnoses: 920, reviewed: 710, pending: 210 },
  { date: "May", diagnoses: 1100, reviewed: 870, pending: 230 },
  { date: "Jun", diagnoses: 980, reviewed: 780, pending: 200 },
];

type Range = "weekly" | "monthly";

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-gray-900 px-4 py-3 shadow-xl border border-gray-700">
      <p className="text-xs font-semibold text-gray-300 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 text-xs">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-gray-400 capitalize">{p.name}:</span>
          <span className="font-bold text-white">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export function AnalyticsChart() {
  const [range, setRange] = useState<Range>("weekly");
  const data = range === "weekly" ? WEEKLY : MONTHLY;

  const total = data.reduce((s, d) => s + d.diagnoses, 0);
  const growth = 12.4;

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary-600" />
              Diagnosis Trends
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-2xl font-bold text-gray-900">{total.toLocaleString("en-IN")}</span>
              <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                +{growth}%
              </span>
            </div>
          </div>
          <div className="flex rounded-xl bg-gray-100 p-1 gap-1">
            {(["weekly", "monthly"] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all capitalize ${
                  range === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 mt-2">
          {[
            { key: "diagnoses", color: "#2D7A4F", label: "Diagnoses" },
            { key: "reviewed",  color: "#3A9E8F", label: "Reviewed" },
            { key: "pending",   color: "#F59E0B", label: "Pending"  },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs text-gray-500">{label}</span>
            </div>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <motion.div
          key={range}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
              <defs>
                {[
                  { id: "gradD", color: "#2D7A4F" },
                  { id: "gradR", color: "#3A9E8F" },
                  { id: "gradP", color: "#F59E0B" },
                ].map(({ id, color }) => (
                  <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={color} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="diagnoses" stroke="#2D7A4F" strokeWidth={2.5} fill="url(#gradD)" />
              <Area type="monotone" dataKey="reviewed"  stroke="#3A9E8F" strokeWidth={2}   fill="url(#gradR)" />
              <Area type="monotone" dataKey="pending"   stroke="#F59E0B" strokeWidth={2}   fill="url(#gradP)" strokeDasharray="4 2" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </CardContent>
    </Card>
  );
}
