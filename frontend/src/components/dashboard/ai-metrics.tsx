"use client";

import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Cpu, Clock, Target, Zap } from "lucide-react";

const radarData = [
  { subject: "Rice",   accuracy: 94 },
  { subject: "Wheat",  accuracy: 91 },
  { subject: "Maize",  accuracy: 89 },
  { subject: "N-Def",  accuracy: 96 },
  { subject: "Fe-Def", accuracy: 88 },
  { subject: "Zn-Def", accuracy: 92 },
];

const metrics = [
  { label: "Overall Accuracy", value: "92.4%", icon: Target, color: "text-primary-600", bg: "bg-primary-50",  accent: "#2D7A4F" },
  { label: "Avg Inference",    value: "1.24s",  icon: Clock,  color: "text-teal-600",   bg: "bg-teal-50",    accent: "#3A9E8F" },
  { label: "Model Version",    value: "v2.1",   icon: Cpu,    color: "text-indigo-600", bg: "bg-indigo-50",  accent: "#6366F1" },
  { label: "Uptime",           value: "99.9%",  icon: Zap,    color: "text-amber-600",  bg: "bg-amber-50",   accent: "#F59E0B" },
];

export function AiMetrics() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-indigo-500" />
          Model Performance
        </CardTitle>
        <p className="text-xs text-gray-500">ResNet50-v2.1.0 · AWS SageMaker</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Metric grid */}
        <div className="grid grid-cols-2 gap-2">
          {metrics.map(({ label, value, icon: Icon, color, bg, accent }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
              className="relative rounded-xl p-3 text-center overflow-hidden"
              style={{ backgroundColor: bg.replace("bg-", "") === bg ? "#f9fafb" : undefined }}
            >
              <div className={`mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-xl ${bg}`}>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <p className="text-base font-bold text-gray-900">{value}</p>
              <p className="text-[10px] text-gray-500 mt-0.5 leading-tight">{label}</p>
              {/* Accent bottom line */}
              <div className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full" style={{ backgroundColor: accent + "40" }} />
            </motion.div>
          ))}
        </div>

        {/* Radar chart */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1">Per-class accuracy</p>
          <ResponsiveContainer width="100%" height={160}>
            <RadarChart data={radarData} margin={{ top: 4, right: 8, bottom: 4, left: 8 }}>
              <PolarGrid stroke="#E5E7EB" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: "#9CA3AF" }} />
              <Radar
                name="Accuracy"
                dataKey="accuracy"
                stroke="#2D7A4F"
                fill="#2D7A4F"
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Tooltip
                contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px", fontSize: "11px", color: "#F9FAFB" }}
                formatter={(v: number) => [`${v}%`, "Accuracy"]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Progress bars */}
        {[
          { label: "Rice accuracy",  value: 94, color: "#2D7A4F" },
          { label: "Wheat accuracy", value: 91, color: "#3A9E8F" },
          { label: "Maize accuracy", value: 89, color: "#6366F1" },
        ].map(({ label, value, color }, i) => (
          <div key={label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-600">{label}</span>
              <span className="font-semibold text-gray-800">{value}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${value}%` }}
                transition={{ delay: 0.4 + i * 0.1, duration: 0.8, ease: "easeOut" }}
                className="h-full rounded-full"
                style={{ backgroundColor: color }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
