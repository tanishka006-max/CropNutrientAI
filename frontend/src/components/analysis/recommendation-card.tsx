"use client";

import { useState } from "react";
import {
  ChevronDown,
  AlertTriangle,
  Leaf,
  Beaker,
  Clock,
  Droplets,
  Info,
  CheckCircle2,
  FlaskConical,
  ShoppingCart,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { FertilizerRecommendation } from "@/types/analysis.types";

interface RecommendationCardProps {
  recommendations: FertilizerRecommendation[];
}

// ── Buy link helpers ───────────────────────────────────────────────────────

function getAmazonUrl(fertilizerName: string): string {
  const clean = fertilizerName
    .replace(/\(.*?\)/g, "")
    .replace(/·|₄|₂|₃/g, "")
    .trim();
  const query = encodeURIComponent(`${clean} fertilizer agriculture`);
  return `https://www.amazon.in/s?k=${query}`;
}

function getBigHaatUrl(fertilizerName: string): string {
  const clean = fertilizerName
    .replace(/\(.*?\)/g, "")
    .replace(/·|₄|₂|₃/g, "")
    .trim();
  const query = encodeURIComponent(clean);
  return `https://www.bighaat.com/search?q=${query}`;
}

// ── Color coding per type ──────────────────────────────────────────────────

function getTypeStyle(type: string) {
  const t = type.toLowerCase();
  if (t.includes("nitrogen"))  return { bg: "bg-blue-50",   text: "text-blue-700",   dot: "bg-blue-400"   };
  if (t.includes("phosphat"))  return { bg: "bg-purple-50", text: "text-purple-700", dot: "bg-purple-400" };
  if (t.includes("potassic"))  return { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-400" };
  if (t.includes("chelated"))  return { bg: "bg-teal-50",   text: "text-teal-700",   dot: "bg-teal-400"   };
  if (t.includes("micronut"))  return { bg: "bg-green-50",  text: "text-green-700",  dot: "bg-green-400"  };
  if (t.includes("complex"))   return { bg: "bg-amber-50",  text: "text-amber-700",  dot: "bg-amber-400"  };
  return { bg: "bg-gray-50", text: "text-gray-700", dot: "bg-gray-400" };
}

// ── Component ──────────────────────────────────────────────────────────────

export function RecommendationCard({ recommendations }: RecommendationCardProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  if (recommendations.length === 0) {
    return (
      <div className="rounded-xl bg-green-50 border border-green-100 p-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
          <Leaf className="h-5 w-5 text-green-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-green-800">No Treatment Required</p>
          <p className="text-xs text-green-600 mt-0.5">
            Crop appears healthy. Continue regular maintenance schedule.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Fertilizer Recommendations
        </p>
        <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
          {recommendations.length} product{recommendations.length > 1 ? "s" : ""} suggested
        </span>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-100 px-3 py-2.5">
        <Info className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-700">
          <strong>AI Disclaimer:</strong> These recommendations are AI-assisted and should be
          validated by a certified agronomist before large-scale field application.
        </p>
      </div>

      {/* Cards */}
      {recommendations.map((rec, i) => {
        const typeStyle  = getTypeStyle(rec.type ?? "");
        const isOpen     = expandedIndex === i;
        const methods    = Array.isArray(rec.applicationMethod)
          ? rec.applicationMethod
          : [rec.applicationMethod].filter(Boolean);
        const amazonUrl  = getAmazonUrl(rec.name);
        const bigHaatUrl = getBigHaatUrl(rec.name);

        return (
          <div
            key={i}
            className={cn(
              "rounded-xl border overflow-hidden transition-all duration-200",
              isOpen ? "border-primary-200 shadow-md" : "border-gray-100 shadow-card",
            )}
          >
            {/* Header row */}
            <button
              onClick={() => setExpandedIndex(isOpen ? null : i)}
              className="flex items-center justify-between w-full px-4 py-3.5 text-left hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", typeStyle.bg)}>
                  <FlaskConical className={cn("h-4 w-4", typeStyle.text)} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{rec.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={cn("inline-flex items-center gap-1 text-[10px] font-medium", typeStyle.text)}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", typeStyle.dot)} />
                      {rec.type}
                    </span>
                    <span className="text-[10px] text-gray-400">•</span>
                    <span className="text-[10px] text-gray-500 font-medium">{rec.dosage} kg/ha</span>
                  </div>
                </div>
              </div>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-gray-400 transition-transform duration-200",
                  isOpen && "rotate-180",
                )}
              />
            </button>

            {/* Expanded content */}
            {isOpen && (
              <div className="border-t border-gray-100 px-4 pb-5 space-y-4">

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 pt-3">
                  <div className="rounded-lg bg-gray-50 p-2.5 text-center">
                    <p className="text-[10px] font-semibold uppercase text-gray-400 mb-1">Dosage</p>
                    <p className="text-sm font-bold text-gray-800">{rec.dosage}</p>
                    <p className="text-[10px] text-gray-400">kg/ha</p>
                  </div>
                  <div className={cn("rounded-lg p-2.5 text-center", typeStyle.bg)}>
                    <p className="text-[10px] font-semibold uppercase text-gray-400 mb-1">Category</p>
                    <p className={cn("text-xs font-semibold leading-tight", typeStyle.text)}>
                      {rec.type?.replace(" Fertilizer", "") ?? "—"}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2.5 text-center">
                    <p className="text-[10px] font-semibold uppercase text-gray-400 mb-1">Priority</p>
                    <p className="text-xs font-semibold text-gray-700">
                      {i === 0 ? "🥇 Primary" : "🥈 Alternate"}
                    </p>
                  </div>
                </div>

                {/* Application Method */}
                {methods.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <Droplets className="h-3.5 w-3.5 text-teal-500" />
                      <p className="text-xs font-semibold text-gray-600">Application Method</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pl-5">
                      {methods.map((m, j) => (
                        <span key={j} className="rounded-md bg-teal-50 border border-teal-100 px-2.5 py-1 text-xs text-teal-700 font-medium">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Timing */}
                {rec.timing && (
                  <div className="flex items-start gap-2 rounded-lg bg-blue-50 border border-blue-100 px-3 py-2.5">
                    <Clock className="h-3.5 w-3.5 text-blue-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-blue-500 mb-0.5">Application Timing</p>
                      <p className="text-xs text-blue-800 font-medium">{rec.timing}</p>
                    </div>
                  </div>
                )}

                {/* Exceeds limit */}
                {rec.exceedsLimit && (
                  <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2.5">
                    <AlertTriangle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-red-700 mb-0.5">⚠ Exceeds Safe Limit</p>
                      <p className="text-xs text-red-600">
                        Recommended dosage exceeds safety threshold. Consult an agronomist before application.
                      </p>
                    </div>
                  </div>
                )}

                {/* Precautions */}
                {rec.warnings && rec.warnings.length > 0 && !rec.exceedsLimit && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                      <p className="text-xs font-semibold text-gray-600">Precautions</p>
                    </div>
                    <div className="pl-5 space-y-1">
                      {rec.warnings.map((w, j) => (
                        <div key={j} className="flex items-start gap-2 text-xs text-amber-700">
                          <span className="mt-1.5 h-1 w-1 rounded-full bg-amber-400 shrink-0" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* How to apply */}
                <div className="rounded-lg bg-green-50 border border-green-100 px-3 py-2.5 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                    <p className="text-xs font-semibold text-green-700">How to Apply</p>
                  </div>
                  <ul className="pl-5 space-y-0.5">
                    <li className="text-xs text-green-700">
                      • Measure <strong>{rec.dosage} kg</strong> per hectare of field area
                    </li>
                    {methods[0] && (
                      <li className="text-xs text-green-700">
                        • Apply via <strong>{methods[0]}</strong> evenly across crop rows
                      </li>
                    )}
                    {rec.timing && (
                      <li className="text-xs text-green-700">
                        • Best time: <strong>{rec.timing}</strong>
                      </li>
                    )}
                    <li className="text-xs text-green-700">
                      • Water the field after application if no rain expected within 24h
                    </li>
                  </ul>
                </div>

                {/* ✅ Buy Links */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <ShoppingCart className="h-3.5 w-3.5 text-gray-500" />
                    <p className="text-xs font-semibold text-gray-600">Buy This Fertilizer</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Amazon India */}
                    <a
                      href={amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2.5 text-xs font-semibold text-orange-700 hover:bg-orange-100 hover:border-orange-300 transition-all group"
                      onClick={e => e.stopPropagation()}
                    >
                      <span className="text-base leading-none">🛒</span>
                      <span>Amazon India</span>
                      <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </a>

                    {/* BigHaat */}
                    <a
                      href={bigHaatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-xs font-semibold text-green-700 hover:bg-green-100 hover:border-green-300 transition-all group"
                      onClick={e => e.stopPropagation()}
                    >
                      <span className="text-base leading-none">🌿</span>
                      <span>BigHaat</span>
                      <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                    </a>
                  </div>

                  <p className="text-[10px] text-gray-400 text-center">
                    Opens in new tab · Prices set by seller · Not affiliated with CropNutrient AI
                  </p>
                </div>

              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}