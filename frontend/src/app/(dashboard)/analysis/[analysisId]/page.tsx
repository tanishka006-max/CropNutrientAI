"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { GradCamViewer } from "@/components/analysis/gradcam-viewer";
import { ConfidenceGauge } from "@/components/analysis/confidence-gauge";
import { PredictionCard } from "@/components/analysis/prediction-card";
import { SeverityIndicator } from "@/components/analysis/severity-indicator";
import { RecommendationCard } from "@/components/analysis/recommendation-card";
import { ExplainabilityPanel } from "@/components/analysis/explainability-panel";
import { AgronomistReviewPanel } from "@/components/analysis/agronomist-review-panel";
import { AnalysisResultSkeleton } from "@/components/ui/skeleton";
import { useAnalysis } from "@/hooks/use-analysis";
import type { AnalysisResult, AgronomistReview } from "@/types/analysis.types";
import { isLowConfidence, getDeficiencyLabel } from "@/lib/utils";
import { deficiencyInfo } from "@/config/crops";

export default function AnalysisPage() {
  const { analysisId } = useParams<{ analysisId: string }>();
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const { submitReview, fetchAnalysis } = useAnalysis();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const uploadedImage = sessionStorage.getItem("cropnutrient_uploaded_image");

      try {
        const data = await fetchAnalysis(analysisId as string);
        if (cancelled) return;
        if (data) {
          // ✅ Fix original image URL if missing/localhost blob
          if (
            uploadedImage &&
            (!data.imageUrl || data.imageUrl === "")
          ) {
            data.imageUrl = uploadedImage;
          }

          // ✅ ONLY fall back to original image if heatmap URL is truly missing
          // Do NOT override a real heatmap URL (e.g. http://localhost:4000/heatmaps/...)
          const hasRealHeatmap =
            data.gradCamData.heatmapUrl &&
            data.gradCamData.heatmapUrl !== "" &&
            !data.gradCamData.heatmapUrl.startsWith("blob:");

          if (!hasRealHeatmap) {
            // No heatmap yet — fall back to original so viewer isn't black
            data.gradCamData.heatmapUrl = data.imageUrl || uploadedImage || "";
          }

          console.log("PROBS:", JSON.stringify(data.probabilities));
          console.log("HEATMAP URL:", data.gradCamData.heatmapUrl);
          setAnalysis(data);
          return;
        }
      } catch {
        // fall through to session storage
      }

      // Try session storage fallback
      try {
        const stored = sessionStorage.getItem(`analysis_${analysisId}`);
        if (stored && !cancelled) {
          const parsed = JSON.parse(stored) as AnalysisResult;

          if (
            uploadedImage &&
            (!parsed.imageUrl || parsed.imageUrl === "")
          ) {
            parsed.imageUrl = uploadedImage;
          }

          const hasRealHeatmap =
            parsed.gradCamData.heatmapUrl &&
            parsed.gradCamData.heatmapUrl !== "" &&
            !parsed.gradCamData.heatmapUrl.startsWith("blob:");

          if (!hasRealHeatmap) {
            parsed.gradCamData.heatmapUrl = parsed.imageUrl || uploadedImage || "";
          }

          setAnalysis(parsed);
          return;
        }
      } catch {
        // fall through
      }

      if (!cancelled) setAnalysis(null);
    }

    void load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => { cancelled = true; };
  }, [analysisId, fetchAnalysis]);

  const handleReviewSubmit = async (
    data: Omit<AgronomistReview, "reviewerId" | "reviewerName" | "reviewedAt">,
  ) => {
    if (!analysis) return;
    const updated = await submitReview(analysis.id, data);
    if (updated) setAnalysis(updated);
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="h-8 w-48 bg-gray-100 rounded animate-pulse" />
      <AnalysisResultSkeleton />
    </div>
  );

  if (!analysis) return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <p className="text-2xl">🔍</p>
      <p className="text-gray-500">Analysis not found.</p>
      <Link href="/history">
        <Button variant="outline" size="sm">View History</Button>
      </Link>
    </div>
  );

  const defInfo = deficiencyInfo.find((d) => d.type === analysis.primaryPrediction);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/history">
            <Button variant="ghost" size="icon-sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Analysis Result</h1>
            <p className="text-xs text-gray-500">Case ID: {analysis.id}</p>
          </div>
        </div>
        <Link href={`/reports?id=${analysis.id}`}>
          <Button variant="outline" size="sm" className="gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            View Report
          </Button>
        </Link>
      </div>

      {/* Main Result Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT – Image + GradCAM */}
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Leaf Image</span>
                <span className="text-xs font-normal text-gray-400 capitalize">
                  {analysis.cropType} • {new Date(analysis.createdAt).toLocaleDateString("en-IN")}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <GradCamViewer
                originalUrl={analysis.imageUrl}
                heatmapUrl={analysis.gradCamData.heatmapUrl}
                affectedRegions={analysis.gradCamData.affectedRegions}
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* RIGHT – Predictions */}
        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Diagnosis Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-6">
                <ConfidenceGauge confidence={analysis.confidence} size="md" />
                <div className="flex-1">
                  <SeverityIndicator severity={analysis.severity} />
                </div>
              </div>
              <PredictionCard
                prediction={analysis.primaryPrediction}
                confidence={analysis.confidence}
                probabilities={analysis.probabilities}
                lowConfidenceWarning={isLowConfidence(analysis.confidence)}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Tabs */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <Tabs defaultValue="recommendations">
          <TabsList>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            <TabsTrigger value="symptoms">Symptoms</TabsTrigger>
            <TabsTrigger value="explainability">AI Explainability</TabsTrigger>
            <TabsTrigger value="review">Expert Review</TabsTrigger>
          </TabsList>

          <TabsContent value="recommendations">
            <Card>
              <CardContent className="pt-6">
                <RecommendationCard recommendations={analysis.recommendations} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="symptoms">
            <Card>
              <CardContent className="pt-6 space-y-4">
                {defInfo && (
                  <div className="rounded-xl p-4" style={{ backgroundColor: defInfo.bgColor }}>
                    <p className="text-sm font-semibold mb-1" style={{ color: defInfo.color }}>{defInfo.label}</p>
                    <p className="text-sm text-gray-700">{defInfo.description}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Observed Symptoms</p>
                  {analysis.symptoms.length > 0 ? (
                    <ul className="space-y-2">
                      {analysis.symptoms.map((s, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary-500 shrink-0" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-400">No symptoms recorded.</p>
                  )}
                </div>
                {defInfo && defInfo.causes.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">Common Causes</p>
                    <ul className="space-y-2">
                      {defInfo.causes.map((c, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="explainability">
            <ExplainabilityPanel gradCamData={analysis.gradCamData} />
          </TabsContent>

          <TabsContent value="review">
            <AgronomistReviewPanel
              analysisId={analysis.id}
              currentPrediction={analysis.primaryPrediction}
              onSubmit={(d) => handleReviewSubmit(d as any)}
              existingReview={analysis.agronomistReview as never}
            />
          </TabsContent>
        </Tabs>
      </motion.div>
    </div>
  );
}