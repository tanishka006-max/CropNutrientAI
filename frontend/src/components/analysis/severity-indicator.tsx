"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { SEVERITY_LABELS } from "@/lib/constants";
import type { SeverityLevel } from "@/types/analysis.types";

interface SeverityIndicatorProps {
  severity: SeverityLevel;
  showLabel?: boolean;
}

export function SeverityIndicator({ severity, showLabel = true }: SeverityIndicatorProps) {
  const levels: SeverityLevel[] = ["mild", "moderate", "severe"];
  const currentIndex = levels.indexOf(severity);
  const config = SEVERITY_LABELS[severity];

  return (
    <div className="space-y-2">
      {showLabel && (
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Severity Level</p>
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: config.bg, color: config.color }}
          >
            {config.label}
          </span>
        </div>
      )}
      <div className="flex gap-1.5">
        {levels.map((level, i) => {
          const levelConfig = SEVERITY_LABELS[level];
          const isActive = i <= currentIndex;
          return (
            <motion.div
              key={level}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.12, duration: 0.35, ease: "easeOut" }}
              style={{ transformOrigin: "left" }}
              className="flex-1 h-2.5 rounded-full overflow-hidden bg-gray-100"
            >
              <div
                className="h-full rounded-full transition-colors"
                style={{ backgroundColor: isActive ? levelConfig.color : "transparent" }}
              />
            </motion.div>
          );
        })}
      </div>
      <div className="flex justify-between text-[10px] text-gray-400 px-0.5">
        <span>Mild</span>
        <span>Moderate</span>
        <span>Severe</span>
      </div>
    </div>
  );
}
