"use client";

import { formatDateShort, getDeficiencyLabel, formatConfidence } from "@/lib/utils";
import { SEVERITY_LABELS } from "@/lib/constants";
import type { AnalysisResult } from "@/types/analysis.types";
import { Badge } from "@/components/ui/badge";

interface ReportSummaryProps {
  analysis: AnalysisResult;
}

export function ReportSummary({ analysis }: ReportSummaryProps) {
  const severityConfig = SEVERITY_LABELS[analysis.severity];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Diagnostic Report</h2>
          <p className="text-xs text-gray-500 mt-0.5">Case ID: {analysis.id}</p>
        </div>
        <Badge variant={analysis.status === "reviewed" ? "success" : analysis.status === "corrected" ? "info" : "warning"} className="capitalize">
          {analysis.status}
        </Badge>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Crop Type", value: analysis.cropType.charAt(0).toUpperCase() + analysis.cropType.slice(1) },
          { label: "Analysis Date", value: formatDateShort(analysis.createdAt) },
          { label: "Deficiency", value: getDeficiencyLabel(analysis.primaryPrediction) },
          { label: "Confidence", value: formatConfidence(analysis.confidence) },
          { label: "Severity", value: severityConfig.label, color: severityConfig.color },
          { label: "Location", value: analysis.location ?? "—" },
          { label: "Model Version", value: analysis.modelVersion },
          { label: "Inference Time", value: `${analysis.inferenceLatencyMs}ms` },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-lg bg-gray-50 px-3 py-2.5">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">{label}</p>
            <p className="mt-0.5 text-sm font-semibold" style={{ color: color ?? "#111827" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Symptoms */}
      {analysis.symptoms.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Observed Symptoms</p>
          <ul className="space-y-1.5">
            {analysis.symptoms.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Agronomist Notes */}
      {analysis.agronomistReview && (
        <div className="rounded-xl border border-primary-100 bg-primary-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700 mb-2">Agronomist Notes</p>
          <p className="text-sm text-gray-800 leading-relaxed">
            {analysis.agronomistReview.feedback ?? "No additional notes provided."}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Reviewed by {analysis.agronomistReview.reviewerName} •{" "}
            {formatDateShort(analysis.agronomistReview.reviewedAt)}
          </p>
        </div>
      )}
    </div>
  );
}
