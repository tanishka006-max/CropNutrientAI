"use client";

import { motion } from "framer-motion";
import { TrendingUp, Leaf } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const CROPS = [
  { name: "Rice",  score: 82, color: "#2D7A4F", emoji: "🌾", status: "Good" },
  { name: "Wheat", score: 67, color: "#F59E0B", emoji: "🌿", status: "Fair" },
  { name: "Maize", score: 91, color: "#3A9E8F", emoji: "🌽", status: "Excellent" },
];

function RadialGauge({ score, color, size = 72 }: { score: number; color: string; size?: number }) {
  const r = (size / 2) - 7;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const center = size / 2;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={center} cy={center} r={r} fill="none" stroke="#F3F4F6" strokeWidth="6" />
      <motion.circle
        cx={center} cy={center} r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ - dash }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        transform={`rotate(-90 ${center} ${center})`}
      />
      <text
        x={center} y={center + 5}
        textAnchor="middle"
        fontSize="14" fontWeight="700"
        fill="#111827"
      >
        {score}
      </text>
    </svg>
  );
}

export function CropHealthScore() {
  const avg = Math.round(CROPS.reduce((s, c) => s + c.score, 0) / CROPS.length);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-primary-600" />
            Crop Health Scores
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded-full">
            <TrendingUp className="h-3 w-3" />
            +3% week
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-around mb-5">
          {CROPS.map((crop, i) => (
            <motion.div
              key={crop.name}
              className="flex flex-col items-center gap-2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
            >
              <RadialGauge score={crop.score} color={crop.color} />
              <div className="text-center">
                <p className="text-xs font-bold text-gray-800">{crop.name} {crop.emoji}</p>
                <p className="text-[10px] font-semibold" style={{ color: crop.color }}>{crop.status}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-primary-50 border border-primary-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Leaf className="h-4 w-4 text-primary-600 flex-shrink-0" />
          <p className="text-xs text-primary-700">
            Platform avg: <span className="font-bold">{avg}/100</span> — Good overall condition
          </p>
        </motion.div>
      </CardContent>
    </Card>
  );
}
