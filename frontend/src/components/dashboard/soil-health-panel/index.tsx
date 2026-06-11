"use client";

import { motion } from "framer-motion";
import { FlaskConical } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const NUTRIENTS = [
  { label: "Nitrogen (N)",   value: 58, unit: "kg/ha", status: "low",      color: "#F59E0B" },
  { label: "Phosphorus (P)", value: 74, unit: "kg/ha", status: "optimal",  color: "#8B5CF6" },
  { label: "Potassium (K)",  value: 82, unit: "kg/ha", status: "optimal",  color: "#EC4899" },
  { label: "Zinc (Zn)",      value: 34, unit: "ppm",   status: "critical", color: "#EF4444" },
  { label: "Iron (Fe)",      value: 65, unit: "ppm",   status: "optimal",  color: "#3B82F6" },
];

const STATUS_STYLE: Record<string, string> = {
  critical: "text-red-600 bg-red-50",
  low:      "text-amber-600 bg-amber-50",
  optimal:  "text-green-600 bg-green-50",
};

export function SoilHealthPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 text-amber-500" />
          Soil Nutrient Levels
        </CardTitle>
        <p className="text-xs text-gray-400 mt-0.5">Regional 30-day average · Updated daily</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {NUTRIENTS.map((n, i) => (
          <div key={n.label}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-gray-600">{n.label}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-800">{n.value} {n.unit}</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full capitalize ${STATUS_STYLE[n.status]}`}>
                  {n.status}
                </span>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: n.color }}
                initial={{ width: 0 }}
                animate={{ width: `${n.value}%` }}
                transition={{ duration: 1, delay: i * 0.1 + 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
