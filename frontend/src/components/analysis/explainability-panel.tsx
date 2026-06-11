"use client";

import { motion } from "framer-motion";
import { Brain, Info, BarChart2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { GradCamData } from "@/types/analysis.types";

interface ExplainabilityPanelProps {
  gradCamData: GradCamData;
}

export function ExplainabilityPanel({ gradCamData }: ExplainabilityPanelProps) {
  const explainPct = Math.round(gradCamData.explainabilityScore * 100);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50">
            <Brain className="h-4 w-4 text-indigo-600" />
          </div>
          <div>
            <CardTitle>AI Explainability</CardTitle>
            <p className="text-xs text-gray-500 mt-0.5">Why the model made this prediction</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Explainability Score */}
        <div className="flex items-center justify-between rounded-xl bg-indigo-50 px-4 py-3">
          <div>
            <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wider">Explainability Score</p>
            <p className="text-2xl font-bold text-indigo-900 mt-0.5">{explainPct}%</p>
          </div>
          <div className="h-14 w-14 rounded-full border-4 border-indigo-200 flex items-center justify-center bg-white">
            <span className="text-sm font-bold text-indigo-600">{explainPct}</span>
          </div>
        </div>

        {/* Interpretation */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-gray-400" />
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Model Interpretation</p>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed rounded-lg bg-gray-50 px-3 py-2.5">
            {gradCamData.interpretationText}
          </p>
        </div>

        {/* Confidence Reasoning */}
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Confidence Reasoning</p>
          <p className="text-sm text-gray-700 leading-relaxed rounded-lg bg-gray-50 px-3 py-2.5">
            {gradCamData.confidenceReasoning}
          </p>
        </div>

        {/* Feature Importance */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-4 w-4 text-gray-400" />
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Feature Importance</p>
          </div>
          <div className="space-y-2.5">
            {gradCamData.featureImportance.map(({ feature, score }, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700 capitalize">{feature}</span>
                  <span className="text-xs text-gray-500">{Math.round(score * 100)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score * 100}%` }}
                    transition={{ delay: i * 0.08, duration: 0.5, ease: "easeOut" }}
                    className="h-full rounded-full bg-indigo-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Affected Regions */}
        {gradCamData.affectedRegions.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Highlighted Regions</p>
            <div className="flex flex-wrap gap-1.5">
              {gradCamData.affectedRegions.map((region, i) => (
                <span key={i} className="rounded-full bg-red-50 border border-red-100 px-2.5 py-1 text-xs text-red-700 capitalize">
                  {region}
                </span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
