"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getDeficiencyLabel, formatConfidence } from "@/lib/utils";
import { SEVERITY_LABELS } from "@/lib/constants";
import { predictionService } from "@/services/prediction.service";
import type { AnalysisResult } from "@/types/analysis.types";

const cropEmoji: Record<string, string> = { rice: "🌾", wheat: "🌿", maize: "🌽", other: "🌱" };
const statusVariant: Record<string, "success"|"warning"|"info"|"secondary"> = {
  reviewed: "success", pending: "warning", corrected: "info", completed: "success", failed: "secondary",
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function RecentAnalysis() {
  const [refreshing, setRefreshing] = useState(false);
  const [items, setItems] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const res = await predictionService.getAnalysisHistory({ page: 1, limit: 5 });
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Diagnoses</CardTitle>
            <p className="text-xs text-gray-500 mt-0.5">Your latest analyses</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon-sm" onClick={handleRefresh}
              className={refreshing ? "animate-spin text-primary-600" : "text-gray-400"}>
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
            <Link href="/history" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-primary-600 hover:bg-gray-100 transition-colors">
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="h-16 rounded-xl bg-gray-100 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <span className="text-4xl mb-3">🌱</span>
            <p className="text-sm font-medium text-gray-700">No diagnoses yet</p>
            <p className="text-xs text-gray-400 mt-1">Upload a crop leaf image to get started</p>
            <Link href="/upload" className="mt-3">
              <Button size="sm" className="text-xs">Start Diagnosis</Button>
            </Link>
          </div>
        ) : (
          <AnimatePresence>
            <div className="space-y-1">
              {items.map((item, i) => {
                const sev = SEVERITY_LABELS[item.severity ?? "mild"];
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    whileHover={{ x: 3 }}
                  >
                    <Link href={`/analysis/${item.id}`}>
                      <div className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-gray-50 transition-all group">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-xl group-hover:bg-primary-50 transition-colors">
                          {cropEmoji[item.cropType] ?? "🌱"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-gray-800 truncate">
                              {getDeficiencyLabel(item.primaryPrediction)}
                            </p>
                            {sev && (
                              <span
                                className="rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase"
                                style={{ backgroundColor: sev.bg, color: sev.color }}
                              >
                                {sev.label}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-400 capitalize">{item.cropType}</span>
                            {item.location && (
                              <>
                                <span className="text-gray-200">•</span>
                                <span className="text-xs text-gray-400">📍 {item.location}</span>
                              </>
                            )}
                            <span className="text-gray-200">•</span>
                            <span className="text-xs text-gray-400">{timeAgo(item.createdAt)}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className={`text-sm font-bold ${item.confidence >= 0.7 ? "text-green-600" : "text-amber-500"}`}>
                            {formatConfidence(item.confidence)}
                          </span>
                          <Badge variant={statusVariant[item.status] ?? "secondary"} className="capitalize text-[10px] px-1.5 py-0">
                            {item.status}
                          </Badge>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-gray-300 group-hover:text-primary-500 transition-colors shrink-0" />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}