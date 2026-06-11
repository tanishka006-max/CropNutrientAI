"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Sector } from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const DATA = [
  { name: "Nitrogen",   value: 31, color: "#3B82F6", symbol: "N" },
  { name: "Zinc",       value: 22, color: "#06B6D4", symbol: "Zn" },
  { name: "Potassium",  value: 18, color: "#F59E0B", symbol: "K" },
  { name: "Iron",       value: 15, color: "#EF4444", symbol: "Fe" },
  { name: "Phosphorus", value: 9,  color: "#A855F7", symbol: "P" },
  { name: "Healthy",    value: 5,  color: "#22C55E", symbol: "✓" },
];

const renderActiveShape = (props: {
  cx: number; cy: number; innerRadius: number; outerRadius: number;
  startAngle: number; endAngle: number; fill: string;
  payload: { name: string; symbol: string }; value: number;
}) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, value } = props;
  return (
    <g>
      <text x={cx} y={cy - 10} textAnchor="middle" fill={fill} className="text-lg font-bold" style={{ fontSize: 22, fontWeight: 700 }}>
        {value}%
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fill="#6B7280" style={{ fontSize: 11 }}>
        {payload.name}
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 8}
        startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={innerRadius - 4} outerRadius={innerRadius - 1}
        startAngle={startAngle} endAngle={endAngle} fill={fill} />
    </g>
  );
};

export function CropHealthChart() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Deficiency Distribution</CardTitle>
        <p className="text-xs text-gray-500">Across all crops · hover to explore</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              activeIndex={activeIndex}
              activeShape={renderActiveShape as never}
              data={DATA}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={3}
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
            >
              {DATA.map((entry, index) => (
                <Cell key={index} fill={entry.color} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-1">
          {DATA.map((item, i) => (
            <motion.button
              key={item.name}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              onClick={() => setActiveIndex(i)}
              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${
                activeIndex === i ? "bg-gray-100" : "hover:bg-gray-50"
              }`}
            >
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-gray-600 truncate flex-1">{item.name}</span>
              <span className="text-xs font-bold text-gray-800">{item.value}%</span>
            </motion.button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
