"use client";

import { useRef, useState } from "react";
import { Download, Share2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PrintableReport } from "./printable-report";
import type { AnalysisResult } from "@/types/analysis.types";
import toast from "react-hot-toast";

interface PdfReportProps {
  analysis: AnalysisResult;
}

export function PdfReport({ analysis }: PdfReportProps) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPdf = async () => {
    setIsGenerating(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;

      if (!reportRef.current) return;
      const canvas = await html2canvas(reportRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`CropNutrientAI_Report_${analysis.id}.pdf`);
      toast.success("Report downloaded successfully");
    } catch {
      toast.error("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "CropNutrient AI Diagnosis Report",
          text: `Crop diagnosis for ${analysis.cropType} — ${analysis.primaryPrediction}`,
          url: window.location.href,
        });
      } catch {
        // User cancelled share
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Report link copied to clipboard");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Button
          onClick={handleDownloadPdf}
          isLoading={isGenerating}
          className="flex-1 gap-2"
        >
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
        <Button variant="outline" onClick={handleShare} className="gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
        <Button variant="outline" onClick={handlePrint} className="gap-2">
          <Printer className="h-4 w-4" />
          Print
        </Button>
      </div>

      {/* Hidden printable report */}
      <div className="hidden print:block">
        <PrintableReport ref={reportRef} analysis={analysis} />
      </div>

      {/* Visible preview */}
      <div className="rounded-xl border border-gray-100 shadow-card overflow-hidden">
        <div className="bg-gray-100 px-4 py-2 flex items-center gap-2 text-xs text-gray-500">
          <span className="h-3 w-3 rounded-full bg-red-400" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-green-400" />
          <span className="ml-2">Report Preview</span>
        </div>
        <div className="overflow-auto max-h-[600px]">
          <PrintableReport ref={reportRef} analysis={analysis} />
        </div>
      </div>
    </div>
  );
}
