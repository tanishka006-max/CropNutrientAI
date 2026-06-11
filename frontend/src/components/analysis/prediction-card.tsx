"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Leaf } from "lucide-react";
import { getDeficiencyLabel, getDeficiencyColor } from "@/lib/utils";
import { AI_DISCLAIMER } from "@/lib/constants";
import type { DeficiencyType, PredictionProbability } from "@/types/analysis.types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

interface PredictionCardProps {
  prediction: DeficiencyType;
  confidence: number;
  probabilities: PredictionProbability[] | Record<string, number> | null | undefined;
  lowConfidenceWarning?: boolean;
}

export function PredictionCard({
  prediction,
  confidence,
  probabilities,
  lowConfidenceWarning,
}: PredictionCardProps) {
  const color = getDeficiencyColor(prediction);
  const label = getDeficiencyLabel(prediction);
  const isHealthy = prediction === "healthy";

  // ✅ Safely convert probabilities to array regardless of format
  const probabilitiesArray: PredictionProbability[] = Array.isArray(probabilities)
    ? probabilities
    : probabilities && typeof probabilities === "object"
    ? Object.entries(probabilities).map(([key, value]) => ({
        label: key.replace(/_/g, " "),
        probability: typeof value === "number" ? value : 0,
        deficiency: key as DeficiencyType,
      }))
    : [];

  const chartData = probabilitiesArray.map((p) => ({
    name: p.label.split(" ")[0],
    value: Math.round(p.probability * 100),
    color: getDeficiencyColor(p.deficiency),
  }));

  return (
    <div className="space-y-4">
      {/* Primary Prediction */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="rounded-xl border-2 p-4"
        style={{ borderColor: color, backgroundColor: `${color}0F` }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white text-sm font-bold"
            style={{ backgroundColor: color }}
          >
            {isHealthy ? <Leaf className="h-5 w-5" /> : prediction.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color }}>
              {isHealthy ? "Diagnosis Result" : "Detected Deficiency"}
            </p>
            <p className="text-base font-bold text-gray-900">{label}</p>
          </div>
        </div>
      </motion.div>

      {/* Low confidence warning */}
      {lowConfidenceWarning && (
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-700">
            <strong>Low confidence ({Math.round(confidence * 100)}%)</strong> — this prediction may be
            uncertain. Expert agronomist review is strongly recommended.
          </p>
        </div>
      )}

      {/* Probability Distribution */}
      {chartData.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">
            Probability Distribution
          </p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#9CA3AF" }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1F2937",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#F9FAFB",
                }}
                formatter={(v: number) => [`${v}%`, "Probability"]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* AI Disclaimer */}
      <div className="rounded-lg bg-blue-50 border border-blue-100 px-3 py-2.5">
        <p className="text-xs text-blue-700 leading-relaxed">
          <strong>⚠ AI Disclaimer:</strong> {AI_DISCLAIMER}
        </p>
      </div>
    </div>
  );
}