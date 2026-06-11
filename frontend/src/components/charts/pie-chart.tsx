"use client";

import { PieChart as RePieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface PieChartProps {
  data: { name: string; value: number; color: string }[];
  innerRadius?: number;
  height?: number;
}

export function PieChart({ data, innerRadius = 50, height = 200 }: PieChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RePieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={innerRadius} outerRadius={80} paddingAngle={3} dataKey="value">
          {data.map((entry, i) => <Cell key={i} fill={entry.color} stroke="none" />)}
        </Pie>
        <Tooltip
          contentStyle={{ backgroundColor: "#1F2937", border: "none", borderRadius: "8px", fontSize: "12px", color: "#F9FAFB" }}
          formatter={(v: number) => [`${v}%`, ""]}
        />
      </RePieChart>
    </ResponsiveContainer>
  );
}
