"use client";
// ── Working CSV & PDF export utilities ──

import type { AnalysisResult } from "@/types/analysis.types";
import { getDeficiencyLabel, formatDate, formatConfidence } from "./utils";
import { SEVERITY_LABELS } from "./constants";

// ── CSV Export ──
export function exportToCSV(data: Partial<AnalysisResult>[], filename = "cropnutrient-diagnoses") {
  const headers = [
    "Case ID", "Crop Type", "Predicted Deficiency", "Confidence (%)",
    "Severity", "Status", "Location", "Date", "Model Version",
    "Agronomist Reviewed", "Inference Time (ms)"
  ];

  const rows = data.map(item => [
    item.id ?? "",
    item.cropType ?? "",
    getDeficiencyLabel(item.primaryPrediction ?? "healthy"),
    item.confidence !== undefined ? (item.confidence * 100).toFixed(1) : "",
    SEVERITY_LABELS[item.severity ?? "mild"]?.label ?? "",
    item.status ?? "",
    item.location ?? "",
    item.createdAt ? formatDate(item.createdAt) : "",
    item.modelVersion ?? "",
    item.agronomistReview ? "Yes" : "No",
    item.inferenceLatencyMs?.toString() ?? "",
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
  ].join("\n");

  const BOM = "\uFEFF"; // UTF-8 BOM for Excel compatibility
  const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}-${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ── PDF Report Export ──
export async function exportToPDF(elementId: string, filename = "cropnutrient-report") {
  const html2canvas = (await import("html2canvas")).default;
  const { default: jsPDF } = await import("jspdf");

  const element = document.getElementById(elementId);
  if (!element) throw new Error("Element not found");

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
  const pageHeight = pdf.internal.pageSize.getHeight();

  let heightLeft = pdfHeight;
  let position = 0;

  pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - pdfHeight;
    pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(`${filename}-${new Date().toISOString().split("T")[0]}.pdf`);
}

// ── Print Report ──
export function printElement(elementId: string) {
  const element = document.getElementById(elementId);
  if (!element) return;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`
    <html><head>
      <title>CropNutrient AI — Diagnostic Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
        * { box-sizing: border-box; }
        @page { margin: 1cm; }
      </style>
    </head><body>
      ${element.innerHTML}
    </body></html>
  `);
  w.document.close();
  w.focus();
  setTimeout(() => { w.print(); w.close(); }, 500);
}
