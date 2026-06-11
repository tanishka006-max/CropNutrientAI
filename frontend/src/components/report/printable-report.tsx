"use client";

import { forwardRef } from "react";
import type { AnalysisResult } from "@/types/analysis.types";
import { getDeficiencyLabel, formatDate, formatConfidence } from "@/lib/utils";
import { SEVERITY_LABELS, AI_DISCLAIMER, APP_NAME } from "@/lib/constants";

interface PrintableReportProps {
  analysis: AnalysisResult;
}

export const PrintableReport = forwardRef<HTMLDivElement, PrintableReportProps>(
  ({ analysis }, ref) => {
    const severityConfig = SEVERITY_LABELS[analysis.severity];

    return (
      <div
        ref={ref}
        className="bg-white p-8 max-w-3xl mx-auto font-sans text-gray-900"
        style={{ fontFamily: "Arial, sans-serif" }}
      >
        {/* ── Header ───────────────────────────────────────── */}
        <div className="flex items-center justify-between border-b-2 border-green-600 pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-green-700">{APP_NAME}</h1>
            <p className="text-sm text-gray-500">AI-Powered Crop Nutrient Deficiency Report</p>
          </div>
          <div className="text-right text-xs text-gray-500">
            <p>Case ID: {analysis.id}</p>
            <p>Date: {formatDate(analysis.createdAt)}</p>
            <p>Model: {analysis.modelVersion}</p>
          </div>
        </div>

        {/* ── Crop / Field Details ─────────────────────────── */}
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase">Crop</p>
            <p className="font-semibold capitalize">{analysis.cropType}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase">Location</p>
            <p className="font-semibold">{analysis.location ?? "Not specified"}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase">Status</p>
            <p className="font-semibold capitalize">{analysis.status}</p>
          </div>
        </div>

        {/* ── Images ───────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">Original Leaf Image</p>
            <img
              src={analysis.imageUrl}
              alt="Leaf"
              className="w-full rounded-lg object-cover h-48"
              crossOrigin="anonymous"
            />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">Grad-CAM Heatmap</p>
            <img
              src={analysis.gradCamData.heatmapUrl}
              alt="GradCAM"
              className="w-full rounded-lg object-cover h-48"
              crossOrigin="anonymous"
            />
          </div>
        </div>

        {/* ── Diagnosis ────────────────────────────────────── */}
        <div className="mb-6 p-4 border-2 border-green-200 rounded-lg bg-green-50">
          <h2 className="font-bold text-green-800 mb-3">Diagnosis Results</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-gray-500">Deficiency Detected</p>
              <p className="font-bold text-lg text-gray-900">
                {getDeficiencyLabel(analysis.primaryPrediction)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Confidence Score</p>
              <p className="font-bold text-lg">{formatConfidence(analysis.confidence)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Severity</p>
              <p className="font-bold text-lg" style={{ color: severityConfig.color }}>
                {severityConfig.label}
              </p>
            </div>
          </div>
        </div>

        {/* ── Symptoms ─────────────────────────────────────── */}
        {analysis.symptoms.length > 0 && (
          <div className="mb-6">
            <h3 className="font-bold mb-2">Observed Symptoms</h3>
            <ul className="list-disc pl-5 space-y-1">
              {analysis.symptoms.map((s, i) => (
                <li key={i} className="text-sm text-gray-700">{s}</li>
              ))}
            </ul>
          </div>
        )}

        {/* ── Recommendations — full details ───────────────── */}
        {analysis.recommendations.length > 0 && (
          <div className="mb-6">
            <h3 className="font-bold mb-3">
              Fertilizer Recommendations
              <span className="ml-2 text-xs font-normal text-gray-400">
                ({analysis.recommendations.length} product{analysis.recommendations.length > 1 ? "s" : ""})
              </span>
            </h3>

            <div className="space-y-4">
              {analysis.recommendations.map((rec, i) => {
                const methods = Array.isArray(rec.applicationMethod)
                  ? rec.applicationMethod
                  : [rec.applicationMethod].filter(Boolean);

                return (
                  <div key={i} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Card header */}
                    <div className="flex items-center justify-between px-4 py-3 bg-green-50 border-b border-gray-200">
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{rec.name}</p>
                        <p className="text-xs text-green-700 font-medium">{rec.type}</p>
                      </div>
                      <span className="rounded-full bg-white border border-green-200 px-3 py-0.5 text-xs font-bold text-green-700">
                        {i === 0 ? "🥇 Primary" : "🥈 Alternate"}
                      </span>
                    </div>

                    {/* Details grid */}
                    <div className="px-4 py-3 space-y-2">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="bg-gray-50 rounded p-2">
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Dosage</p>
                          <p className="font-bold text-gray-800">{rec.dosage} kg/ha</p>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Application Method</p>
                          <p className="font-medium text-gray-700">{methods.join(", ") || "—"}</p>
                        </div>
                      </div>

                      {/* Timing */}
                      {rec.timing && (
                        <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded px-3 py-2">
                          <span className="text-blue-500 text-xs font-bold mt-0.5">⏰</span>
                          <div>
                            <p className="text-[10px] font-bold text-blue-500 uppercase">Application Timing</p>
                            <p className="text-xs text-blue-800 font-medium">{rec.timing}</p>
                          </div>
                        </div>
                      )}

                      {/* How to apply */}
                      <div className="bg-green-50 border border-green-100 rounded px-3 py-2">
                        <p className="text-[10px] font-bold text-green-700 uppercase mb-1">How to Apply</p>
                        <p className="text-xs text-green-700">
                          • Measure <strong>{rec.dosage} kg</strong> per hectare of field area
                        </p>
                        {methods[0] && (
                          <p className="text-xs text-green-700">
                            • Apply via <strong>{methods[0]}</strong> evenly across crop rows
                          </p>
                        )}
                        {rec.timing && (
                          <p className="text-xs text-green-700">
                            • Best time: <strong>{rec.timing}</strong>
                          </p>
                        )}
                        <p className="text-xs text-green-700">
                          • Water the field after application if no rain expected within 24h
                        </p>
                      </div>

                      {/* Warnings */}
                      {rec.warnings && rec.warnings.length > 0 && (
                        <div className="space-y-1">
                          {rec.warnings.map((w, j) => (
                            <p key={j} className="text-xs text-amber-700 flex items-start gap-1">
                              <span>⚠</span> {w}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Agronomist Review ─────────────────────────────── */}
        {analysis.agronomistReview && (
          <div className="mb-6 p-4 border border-blue-200 rounded-lg bg-blue-50">
            <h3 className="font-bold text-blue-800 mb-2">Agronomist Validation</h3>
            <p className="text-sm">
              <strong>Verified by:</strong> {analysis.agronomistReview.reviewerName}
            </p>
            <p className="text-sm">
              <strong>Prediction correct:</strong>{" "}
              {analysis.agronomistReview.isCorrect ? "Yes ✅" : "No ❌"}
            </p>
            {analysis.agronomistReview.feedback && (
              <p className="text-sm mt-1">
                <strong>Notes:</strong> {analysis.agronomistReview.feedback}
              </p>
            )}
          </div>
        )}

        {/* ── Disclaimer ───────────────────────────────────── */}
        <div className="border-t pt-4 mt-6">
          <p className="text-xs text-gray-500 italic">⚠ {AI_DISCLAIMER}</p>
          <p className="text-xs text-gray-400 mt-1">
            Generated by {APP_NAME} • {formatDate(new Date().toISOString())}
          </p>
        </div>
      </div>
    );
  },
);

PrintableReport.displayName = "PrintableReport";