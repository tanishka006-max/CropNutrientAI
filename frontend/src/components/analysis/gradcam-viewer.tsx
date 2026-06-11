"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, Layers, SplitSquareHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { ImagePreview } from "@/components/upload/image-preview";

type ViewMode = "original" | "heatmap" | "split";

interface GradCamViewerProps {
  originalUrl: string;
  heatmapUrl: string;
  affectedRegions?: string[];
}

const viewModes = [
  { key: "original" as ViewMode, label: "Original", icon: Eye },
  { key: "heatmap" as ViewMode, label: "Heatmap", icon: Layers },
  { key: "split" as ViewMode, label: "Split View", icon: SplitSquareHorizontal },
];

export function GradCamViewer({ originalUrl, heatmapUrl, affectedRegions }: GradCamViewerProps) {
  const [mode, setMode] = useState<ViewMode>("heatmap");

  return (
    <div className="space-y-3">
      {/* Toggle bar */}
      <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
        {viewModes.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-all",
              mode === key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <Icon className="h-3 w-3" />
            {label}
          </button>
        ))}
      </div>

      {/* Image Display */}
      <div className="relative rounded-xl overflow-hidden bg-gray-900 min-h-[260px]">
        <AnimatePresence mode="wait">
          {mode === "original" && (
            <motion.div key="original" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ImagePreview src={originalUrl} className="h-64" />
            </motion.div>
          )}
          {mode === "heatmap" && (
            <motion.div key="heatmap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <img src={heatmapUrl} alt="Grad-CAM heatmap" className="w-full h-64 object-cover" />
              <div className="absolute bottom-3 left-3 rounded-lg bg-black/50 px-2.5 py-1.5 backdrop-blur-sm">
                <p className="text-xs text-white font-medium">Grad-CAM Overlay</p>
                <p className="text-[10px] text-gray-300">Red = high activation regions</p>
              </div>
            </motion.div>
          )}
          {mode === "split" && (
            <motion.div
              key="split"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-64"
            >
              <div className="flex-1 overflow-hidden">
                <img src={originalUrl} alt="Original" className="w-full h-full object-cover" />
                <div className="absolute bottom-3 left-3 rounded bg-black/50 px-2 py-1">
                  <span className="text-xs text-white">Original</span>
                </div>
              </div>
              <div className="w-px bg-white/40" />
              <div className="flex-1 overflow-hidden">
                <img src={heatmapUrl} alt="Heatmap" className="w-full h-full object-cover" />
                <div className="absolute bottom-3 right-3 rounded bg-black/50 px-2 py-1">
                  <span className="text-xs text-white">Grad-CAM</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Heatmap Legend */}
      {(mode === "heatmap" || mode === "split") && (
        <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
          <div className="h-3 flex-1 rounded-full" style={{
            background: "linear-gradient(to right, #1a1aff, #00ff00, #ffff00, #ff0000)"
          }} />
          <div className="flex justify-between text-[10px] text-gray-400 w-full absolute px-3">
            <span>Low activation</span>
            <span>High activation</span>
          </div>
        </div>
      )}

      {affectedRegions && affectedRegions.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1.5">Affected Leaf Regions:</p>
          <div className="flex flex-wrap gap-1.5">
            {affectedRegions.map((region, i) => (
              <span key={i} className="rounded-full bg-red-50 border border-red-100 px-2.5 py-0.5 text-xs text-red-700 capitalize">
                {region}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
