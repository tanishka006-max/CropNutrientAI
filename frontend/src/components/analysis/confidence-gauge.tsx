"use client";

import { motion } from "framer-motion";
import { cn, formatConfidence } from "@/lib/utils";

interface ConfidenceGaugeProps {
  confidence: number;
  size?: "sm" | "md" | "lg";
}

export function ConfidenceGauge({ confidence, size = "md" }: ConfidenceGaugeProps) {
  const pct = confidence * 100;
  const radius = size === "lg" ? 54 : size === "md" ? 44 : 32;
  const stroke = size === "lg" ? 8 : 6;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const svgSize = (radius + stroke) * 2 + 4;

  const color =
    confidence >= 0.85
      ? "#2D7A4F"
      : confidence >= 0.7
      ? "#3A9E8F"
      : confidence >= 0.5
      ? "#F59E0B"
      : "#EF4444";

  const label =
    confidence >= 0.85 ? "Very High" :
    confidence >= 0.7 ? "High" :
    confidence >= 0.5 ? "Medium" : "Low";

  const textSize =
    size === "lg" ? "text-2xl" : size === "md" ? "text-xl" : "text-base";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg width={svgSize} height={svgSize}>
          {/* Background ring */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke="#F3F4F6"
            strokeWidth={stroke}
          />
          {/* Progress ring */}
          <motion.circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            style={{ transformOrigin: "center", transform: "rotate(-90deg)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-bold font-display", textSize)} style={{ color }}>
            {Math.round(pct)}%
          </span>
          <span className="text-xs text-gray-500 font-medium">{label}</span>
        </div>
      </div>
      <p className="text-xs text-gray-500 text-center">Confidence Score</p>
    </div>
  );
}
