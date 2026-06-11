"use client";

import {
  LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface LineChartProps {
  data: Record<string, string | number>[];
  lines: { key: string; color: string; label: string }[];
  xKey: string;
  height?: number;
}

export function LineChart({ data, lines, xKey, height = 240 }: LineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ReLineChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
        <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px", fontSize: "12px", color: "#F9FAFB" }}
        />
        <Legend wrapperStyle={{ fontSize: "11px" }} />
        {lines.map(({ key, color, label }) => (
          <Line key={key} type="monotone" dataKey={key} name={label} stroke={color} strokeWidth={2} dot={false} />
        ))}
      </ReLineChart>
    </ResponsiveContainer>
  );
}
