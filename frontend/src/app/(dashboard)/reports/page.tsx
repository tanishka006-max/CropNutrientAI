"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Download, Share2, Printer, Eye,
  CheckCircle, Leaf, Beaker, BarChart2,
  RefreshCw, AlertTriangle, Clock, Droplets,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateShort, getDeficiencyLabel } from "@/lib/utils";
import { exportToPDF, printElement } from "@/lib/export";
import { SEVERITY_LABELS, AI_DISCLAIMER } from "@/lib/constants";
import { predictionService } from "@/services/prediction.service";
import type { AnalysisResult, FertilizerRecommendation } from "@/types/analysis.types";
import toast from "react-hot-toast";

// ── Types ──────────────────────────────────────────────────────────────────
type ReportItem = {
  id: string;
  analysisId: string;
  cropType: string;
  diagnosis: string;
  confidence: number;
  severity: string;
  createdAt: string;
  status: string;
  location: string;
  symptoms: string[];
  recommendations: FertilizerRecommendation[];
  agronomistNote: string;
  modelVersion?: string;
};

function toReportItem(a: AnalysisResult, index: number): ReportItem {
  return {
    id: `RPT-${String(index + 1).padStart(3, "0")}`,
    analysisId: a.id,
    cropType: a.cropType,
    diagnosis: a.primaryPrediction,
    confidence: a.confidence,
    severity: a.severity ?? "mild",
    createdAt: a.createdAt,
    status: a.status,
    location: a.location ?? "—",
    symptoms: a.symptoms ?? [],
    // ✅ Pass full recommendations array, not just first item as string
    recommendations: a.recommendations ?? [],
    agronomistNote: a.agronomistReview
      ? (a.agronomistReview as { feedback?: string }).feedback ?? ""
      : "",
    modelVersion: a.modelVersion ?? "ResNet50-v2.1.0",
  };
}

// ── Recommendation block shown inside report preview ──────────────────────
function RecommendationBlock({ rec, index }: { rec: FertilizerRecommendation; index: number }) {
  const methods = Array.isArray(rec.applicationMethod)
    ? rec.applicationMethod
    : [rec.applicationMethod].filter(Boolean);

  return (
    <div className="rounded-xl border border-primary-100 bg-primary-50 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100">
            <Beaker className="h-3.5 w-3.5 text-primary-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">{rec.name}</p>
            <p className="text-[10px] text-primary-600 font-medium">{rec.type}</p>
          </div>
        </div>
        <span className="rounded-full bg-white border border-primary-200 px-2.5 py-0.5 text-xs font-bold text-primary-700">
          {index === 0 ? "Primary" : "Alternate"}
        </span>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-white rounded-lg p-2 border border-primary-100">
          <p className="text-[10px] text-gray-400 mb-0.5 uppercase font-semibold">Dosage</p>
          <p className="font-bold text-gray-800">{rec.dosage} kg/ha</p>
        </div>
        <div className="bg-white rounded-lg p-2 border border-primary-100">
          <p className="text-[10px] text-gray-400 mb-0.5 uppercase font-semibold">Priority</p>
          <p className="font-bold text-gray-800">{index === 0 ? "🥇 First choice" : "🥈 Alternative"}</p>
        </div>
      </div>

      {/* Application method */}
      {methods.length > 0 && (
        <div className="flex items-start gap-2">
          <Droplets className="h-3.5 w-3.5 text-teal-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] font-semibold text-gray-500 uppercase mb-1">Application Method</p>
            <div className="flex flex-wrap gap-1">
              {methods.map((m, j) => (
                <span key={j} className="rounded-md bg-teal-50 border border-teal-100 px-2 py-0.5 text-xs text-teal-700 font-medium">
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Timing */}
      {rec.timing && (
        <div className="flex items-start gap-2 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
          <Clock className="h-3.5 w-3.5 text-blue-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-[10px] font-semibold text-blue-500 uppercase mb-0.5">Timing</p>
            <p className="text-xs text-blue-800 font-medium">{rec.timing}</p>
          </div>
        </div>
      )}

      {/* Warnings */}
      {rec.warnings && rec.warnings.length > 0 && (
        <div className="space-y-1">
          {rec.warnings.map((w, j) => (
            <div key={j} className="flex items-start gap-2 text-xs text-amber-700">
              <AlertTriangle className="h-3 w-3 text-amber-400 mt-0.5 shrink-0" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      {/* How to apply */}
      <div className="bg-green-50 border border-green-100 rounded-lg px-3 py-2 space-y-0.5">
        <p className="text-[10px] font-bold text-green-700 uppercase mb-1">How to Apply</p>
        <p className="text-xs text-green-700">• Measure <strong>{rec.dosage} kg</strong> per hectare of field area</p>
        {methods[0] && <p className="text-xs text-green-700">• Apply via <strong>{methods[0]}</strong> evenly across crop rows</p>}
        {rec.timing && <p className="text-xs text-green-700">• Best time: <strong>{rec.timing}</strong></p>}
        <p className="text-xs text-green-700">• Water field after application if no rain within 24h</p>
      </div>
    </div>
  );
}

// ── ReportCard ─────────────────────────────────────────────────────────────
function ReportCard({
  report,
  defaultExpanded,
  onDownload,
  onPrint,
  onShare,
}: {
  report: ReportItem;
  defaultExpanded?: boolean;
  onDownload: () => void;
  onPrint: () => void;
  onShare: () => void;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded ?? false);
  const sev = SEVERITY_LABELS[report.severity as keyof typeof SEVERITY_LABELS] ?? {
    label: report.severity, color: "#6B7280", bg: "#F3F4F6",
  };

  return (
    <motion.div layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-white border border-gray-100 overflow-hidden"
      style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.07)" }}>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 shrink-0">
              <FileText className="h-5 w-5 text-primary-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-gray-900">{report.id}</p>
                <Badge
                  variant={report.status === "reviewed" || report.status === "completed" ? "success" : "info"}
                  className="capitalize text-xs"
                >
                  {report.status}
                </Badge>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {report.cropType.charAt(0).toUpperCase() + report.cropType.slice(1)} •{" "}
                {formatDateShort(report.createdAt)} • 📍 {report.location}
              </p>
            </div>
          </div>
          <button
            onClick={() => setExpanded(v => !v)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-50 transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            {expanded ? "Hide" : "Preview"}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-gray-50 px-3 py-2.5 text-center">
            <p className="text-xs text-gray-400 mb-0.5">Deficiency</p>
            <p className="text-xs font-bold text-gray-800">
              {getDeficiencyLabel(report.diagnosis as never).split(" ")[0]}
            </p>
          </div>
          <div className="rounded-xl bg-gray-50 px-3 py-2.5 text-center">
            <p className="text-xs text-gray-400 mb-0.5">Confidence</p>
            <p className={`text-xs font-bold ${report.confidence >= 0.7 ? "text-green-600" : "text-amber-600"}`}>
              {Math.round(report.confidence * 100)}%
            </p>
          </div>
          <div className="rounded-xl px-3 py-2.5 text-center" style={{ backgroundColor: sev.bg }}>
            <p className="text-xs mb-0.5" style={{ color: sev.color }}>Severity</p>
            <p className="text-xs font-bold" style={{ color: sev.color }}>{sev.label}</p>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button size="sm" className="flex-1 gap-1.5 text-xs" onClick={onDownload}>
            <Download className="h-3.5 w-3.5" /> Download PDF
          </Button>
          <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={onPrint}>
            <Printer className="h-3.5 w-3.5" /> Print
          </Button>
          <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={onShare}>
            <Share2 className="h-3.5 w-3.5" /> Share
          </Button>
        </div>
      </div>

      {/* Expanded preview */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div id={`report-preview-${report.id}`} className="p-6 bg-gradient-to-br from-gray-50 to-white">

              {/* Report header */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-primary-200">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary-600 flex items-center justify-center">
                    <Leaf className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-primary-700 text-base">CropNutrient AI</p>
                    <p className="text-xs text-gray-500">Agricultural Diagnostic Report</p>
                  </div>
                </div>
                <div className="text-right text-xs text-gray-500">
                  <p className="font-semibold">Case: {report.id}</p>
                  <p>{formatDateShort(report.createdAt)}</p>
                  <p>Model: {report.modelVersion}</p>
                </div>
              </div>

              {/* Crop + Diagnosis info */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Crop Information</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Crop Type</span>
                      <span className="font-semibold capitalize">{report.cropType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Location</span>
                      <span className="font-semibold">{report.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status</span>
                      <span className="font-semibold capitalize">{report.status}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2">Diagnosis Result</p>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Deficiency</span>
                      <span className="font-semibold">{getDeficiencyLabel(report.diagnosis as never)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Confidence</span>
                      <span className={`font-semibold ${report.confidence >= 0.7 ? "text-green-600" : "text-amber-600"}`}>
                        {Math.round(report.confidence * 100)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Severity</span>
                      <span className="font-semibold" style={{ color: sev.color }}>{sev.label}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Symptoms */}
              {report.symptoms.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-2 flex items-center gap-1.5">
                    <BarChart2 className="h-3.5 w-3.5" /> Observed Symptoms
                  </p>
                  <ul className="space-y-1">
                    {report.symptoms.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary-400 shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* ✅ Full recommendations with all details */}
              {report.recommendations.length > 0 && (
                <div className="mb-5">
                  <p className="text-xs font-bold text-gray-400 uppercase mb-3 flex items-center gap-1.5">
                    <Beaker className="h-3.5 w-3.5" /> Recommended Treatment
                    <span className="ml-1 text-[10px] font-normal text-gray-400">
                      ({report.recommendations.length} product{report.recommendations.length > 1 ? "s" : ""})
                    </span>
                  </p>
                  <div className="space-y-3">
                    {report.recommendations.map((rec, i) => (
                      <RecommendationBlock key={i} rec={rec} index={i} />
                    ))}
                  </div>
                </div>
              )}

              {/* Agronomist note */}
              {report.agronomistNote && (
                <div className="mb-5 rounded-xl bg-blue-50 border border-blue-100 p-4">
                  <p className="text-xs font-bold text-blue-700 uppercase mb-1 flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5" /> Agronomist Validation
                  </p>
                  <p className="text-sm text-gray-700">{report.agronomistNote}</p>
                </div>
              )}

              {/* Disclaimer */}
              <div className="rounded-xl bg-amber-50 border border-amber-100 px-4 py-3">
                <p className="text-xs text-amber-700">⚠ {AI_DISCLAIMER}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const searchParams = useSearchParams();
  const targetId     = searchParams.get("id");
  const [reports, setReports]         = useState<ReportItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  const loadReports = async () => {
    setLoading(true);
    try {
      const res   = await predictionService.getAnalysisHistory({ page: 1, limit: 50 });
      const items = (res.data ?? [])
        .filter(a => a.status !== "failed")
        .map((a, i) => toReportItem(a, i));
      setReports(items);
    } catch {
      setReports([]);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadReports(); }, []);

  const handleDownload = async (report: ReportItem) => {
    setIsGenerating(report.id);
    try {
      const element = document.getElementById(`report-preview-${report.id}`);
      if (!element) {
        toast.error("Please click 'Preview' first to expand the report, then download.");
        return;
      }
      await exportToPDF(`report-preview-${report.id}`, `CropNutrient_${report.id}`);
      toast.success("✅ PDF downloaded successfully!");
    } catch {
      toast.error("PDF generation failed. Try printing instead.");
    } finally {
      setIsGenerating(null);
    }
  };

  const handlePrint = (report: ReportItem) => {
    const element = document.getElementById(`report-preview-${report.id}`);
    if (!element) {
      toast.error("Please click 'Preview' first, then print.");
      return;
    }
    printElement(`report-preview-${report.id}`);
  };

  const handleShare = async (report: ReportItem) => {
    const url = `${window.location.origin}/analysis/${report.analysisId}`;
    if (navigator.share) {
      await navigator.share({ title: `CropNutrient AI Report ${report.id}`, url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("📋 Report link copied to clipboard!");
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Diagnostic Reports</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Click <strong>Preview</strong> on any report, then download or print it.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => void loadReports()} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </motion.div>

      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-blue-100 bg-blue-50 px-5 py-4 flex items-start gap-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <FileText className="h-4 w-4 text-blue-600" />
        </div>
        <div>
          <p className="text-sm font-semibold text-blue-800">How to download a report</p>
          <p className="text-xs text-blue-600 mt-0.5">
            1. Click <strong>Preview</strong> to expand → 2. Click <strong>Download PDF</strong> to save.
            You can also <strong>Print</strong> directly or <strong>Share</strong> a link.
          </p>
        </div>
      </motion.div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="h-8 w-8 mx-auto border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 mt-3">Loading reports...</p>
        </div>
      ) : reports.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-4xl mb-3">📋</p>
          <p className="text-sm font-medium text-gray-700">No reports yet</p>
          <p className="text-xs text-gray-400 mt-1">Complete a diagnosis to generate your first report</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report, i) => (
            <motion.div key={report.id} initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 + 0.2 }}>
              <ReportCard
                report={report}
                defaultExpanded={targetId === report.analysisId}
                onDownload={() => handleDownload(report)}
                onPrint={() => handlePrint(report)}
                onShare={() => handleShare(report)}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}