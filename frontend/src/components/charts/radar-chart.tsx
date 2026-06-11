"use client";

import {
  RadarChart as ReRadarChart, Radar, PolarGrid,
  PolarAngleAxis, ResponsiveContainer, Tooltip,
} from "recharts";

interface RadarChartProps {
  data: { subject: string; value: number }[];
  color?: string;
  height?: number;
}

export function RadarChart({ data, color = "#2D7A4F", height = 200 }: RadarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReRadarChart data={data}>
        <PolarGrid stroke="#E5E7EB" />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#9CA3AF" }} />
        <Radar dataKey="value" stroke={color} fill={color} fillOpacity={0.15} strokeWidth={2} />
        <Tooltip
          contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px", fontSize: "12px", color: "#F9FAFB" }}
        />
      </ReRadarChart>
    </ResponsiveContainer>
  );
}
