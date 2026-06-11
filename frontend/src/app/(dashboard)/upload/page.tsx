"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Leaf, Info, CheckCircle, AlertTriangle, Sparkles, ShieldAlert } from "lucide-react";
import { UploadZone } from "@/components/upload/upload-zone";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { predictionService } from "@/services/prediction.service";
import { useAuthStore } from "@/store/auth-store";
import { hasRealBackendToken } from "@/lib/auth";
import type { CropType } from "@/types/analysis.types";

type Stage = "idle" | "validating" | "uploading" | "processing" | "complete" | "error";

const STAGES = [
  { key: "validating",  label: "Checking image…",      icon: "🔍" },
  { key: "uploading",   label: "Uploading image",       icon: "📤" },
  { key: "processing",  label: "AI analysis running…",  icon: "🤖" },
  { key: "complete",    label: "Diagnosis complete!",   icon: "✅" },
];

const TIPS = [
  { emoji: "☀️", text: "Use natural daylight or bright shade for best results" },
  { emoji: "🎯", text: "Fill the frame with a single leaf for maximum accuracy" },
  { emoji: "🔍", text: "Ensure affected regions (spots, yellowing) are clearly visible" },
  { emoji: "📐", text: "Hold camera steady — blurry images lower accuracy significantly" },
  { emoji: "🌿", text: "Choose a representative leaf — not the oldest or newest" },
];

// ── Client-side pre-checks (instant, no API call) ──────────────────────────

const BLOCKED_TYPES = ["image/gif", "image/webp", "image/svg+xml", "image/bmp"];
const MAX_SIZE_MB   = 10;
const MIN_DIM       = 100; // px

interface ClientCheckResult {
  ok: boolean;
  reason?: string;
}

async function clientSideCheck(file: File): Promise<ClientCheckResult> {
  // 1. File type
  if (BLOCKED_TYPES.includes(file.type)) {
    return { ok: false, reason: "Only JPEG and PNG images are supported." };
  }

  // 2. File size
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return { ok: false, reason: `Image is too large. Maximum size is ${MAX_SIZE_MB} MB.` };
  }

  // 3. Minimum dimensions
  const dims = await getImageDimensions(file);
  if (dims.width < MIN_DIM || dims.height < MIN_DIM) {
    return {
      ok: false,
      reason: `Image is too small (${dims.width}×${dims.height}px). Minimum is ${MIN_DIM}×${MIN_DIM}px.`,
    };
  }

  return { ok: true };
}

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      resolve({ width: 999, height: 999 }); // can't read dims, let backend handle
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

// ── Component ──────────────────────────────────────────────────────────────

export default function UploadPage() {
  const router          = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [stage, setStage]       = useState<Stage>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleFileSelect = async (file: File, cropType: CropType) => {
    if (!isAuthenticated || !hasRealBackendToken()) {
      setErrorMsg("Log in with the backend API running (port 4000). Demo sessions cannot run analysis.");
      setStage("error");
      router.push("/login");
      return;
    }

    setErrorMsg("");

    // ── Step 1: instant client-side checks ────────────────────────────────
    setStage("validating");
    const check = await clientSideCheck(file);
    if (!check.ok) {
      setErrorMsg(check.reason ?? "Invalid image.");
      setStage("error");
      return;
    }

    // ── Step 2: upload + process ───────────────────────────────────────────
    setStage("uploading");
    setProgress(0);

    sessionStorage.removeItem("cropnutrient_uploaded_image");
    sessionStorage.removeItem("latest_analysis");
    sessionStorage.removeItem("cropnutrient_analysis_result");

    const reader = new FileReader();
    reader.onload = (e) => {
      sessionStorage.setItem("cropnutrient_uploaded_image", e.target?.result as string);
      sessionStorage.setItem("cropnutrient_crop_type", cropType);
    };
    reader.readAsDataURL(file);

    const progressInterval = setInterval(() => {
      setProgress((p) => (p < 85 ? p + Math.random() * 6 : p));
    }, 400);

    try {
      setStage("processing");
      setProgress(20);

      const result = await predictionService.predictFromFile(file, cropType);

      sessionStorage.setItem("cropnutrient_analysis_result", JSON.stringify(result));
      sessionStorage.setItem("cropnutrient_diagnosis_id", result.id);

      clearInterval(progressInterval);
      setProgress(100);
      setStage("complete");

      setTimeout(() => router.push(`/analysis/${result.id}`), 1200);
    } catch (err) {
      clearInterval(progressInterval);

      // ✅ Parse the backend error message (leaf validation returns 400 with detail)
      let message = "Upload failed. Ensure backend, worker, Redis, PostgreSQL, and AI service are running.";
      if (err instanceof Error) {
        message = err.message;
      }

      // Check if it's a leaf validation error from backend (HTTP 400)
      const isLeafError =
        message.toLowerCase().includes("not a") ||
        message.toLowerCase().includes("leaf") ||
        message.toLowerCase().includes("crop");

      setErrorMsg(message);
      setStage("error");

      // If it's specifically a leaf error, we flag it differently
      if (isLeafError) {
        setErrorMsg(
          "❌ " + message +
          "\n\nPlease upload a clear photo of a wheat, rice, or maize leaf."
        );
      }
    }
  };

  const stageIndex = STAGES.findIndex((s) => s.key === stage);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900">Upload & Diagnose</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Upload a clear crop leaf image — only wheat, rice, and maize leaves are supported
        </p>
      </motion.div>

      {/* ✅ Supported images banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3"
      >
        <ShieldAlert className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
        <div className="text-xs text-blue-700">
          <strong>Supported images only:</strong> Clear photographs of crop leaves (wheat 🌿, rice 🌾, maize 🌽).
          Advertisements, screenshots, seed packets, animals, or any non-leaf images will be rejected automatically.
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload card */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <Card className="overflow-hidden">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-teal-500">
                  <Leaf className="h-4 w-4 text-white" />
                </div>
                <CardTitle>Leaf Image Analysis</CardTitle>
                <div className="ml-auto flex items-center gap-1.5 rounded-full bg-primary-50 border border-primary-100 px-2.5 py-1">
                  <Sparkles className="h-3 w-3 text-primary-500" />
                  <span className="text-xs font-semibold text-primary-700">ResNet50 AI</span>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <AnimatePresence mode="wait">

                {stage === "idle" && (
                  <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <UploadZone onFileSelect={handleFileSelect} />
                  </motion.div>
                )}

                {(stage === "validating" || stage === "uploading" || stage === "processing") && (
                  <motion.div
                    key="progress"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6 py-8"
                  >
                    {STAGES.filter(s => s.key !== "complete").map((s, i) => {
                      const active = s.key === stage;
                      const done   = stageIndex > i;

                      return (
                        <div key={s.key} className="flex items-center gap-4">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${
                            done    ? "bg-green-100" :
                            active  ? "bg-primary-100 animate-pulse" :
                                      "bg-gray-100"
                          }`}>
                            {done
                              ? <CheckCircle className="h-5 w-5 text-green-600" />
                              : s.icon}
                          </div>
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${active ? "text-gray-900" : done ? "text-gray-500" : "text-gray-300"}`}>
                              {s.label}
                            </p>
                            {active && s.key !== "validating" && (
                              <div className="mt-2 h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                                <motion.div
                                  className="h-full rounded-full bg-gradient-to-r from-primary-500 to-teal-500"
                                  animate={{ width: `${progress}%` }}
                                  transition={{ duration: 0.3 }}
                                />
                              </div>
                            )}
                            {active && s.key === "validating" && (
                              <p className="text-xs text-gray-400 mt-1">
                                Checking this is a valid crop leaf image…
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <p className="text-xs text-center text-gray-400">
                      Backend → queue → AI service. This may take 30–90 seconds.
                    </p>
                  </motion.div>
                )}

                {stage === "complete" && (
                  <motion.div
                    key="complete"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center py-12 gap-4"
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <p className="text-lg font-semibold text-gray-900">Diagnosis Complete!</p>
                    <p className="text-sm text-gray-500">Redirecting to results…</p>
                  </motion.div>
                )}

                {stage === "error" && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center py-10 gap-4"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
                      <AlertTriangle className="h-7 w-7 text-red-500" />
                    </div>

                    <div className="text-center max-w-md space-y-2">
                      {errorMsg.split("\n\n").map((line, i) => (
                        <p key={i} className={`text-sm ${i === 0 ? "text-red-600 font-medium" : "text-gray-500"}`}>
                          {line}
                        </p>
                      ))}
                    </div>

                    {/* Valid examples hint */}
                    <div className="rounded-xl bg-gray-50 border border-gray-100 px-4 py-3 text-center">
                      <p className="text-xs font-semibold text-gray-600 mb-1">Valid image examples</p>
                      <p className="text-xs text-gray-500">
                        🌾 Rice leaf · 🌿 Wheat leaf · 🌽 Maize leaf
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Clear photo, good lighting, leaf fills the frame
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => { setStage("idle"); setErrorMsg(""); }}
                      className="rounded-xl bg-primary-600 text-white px-5 py-2 text-sm font-semibold hover:bg-primary-700 transition-colors"
                    >
                      Try a different image
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tips panel */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="h-4 w-4 text-primary-500" />
                Photography Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {TIPS.map((tip) => (
                <div key={tip.text} className="flex items-start gap-2.5">
                  <span className="text-base shrink-0">{tip.emoji}</span>
                  <p className="text-xs text-gray-600 leading-relaxed">{tip.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* What NOT to upload */}
          <Card className="border-red-100">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-4 w-4" />
                Not Supported
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { emoji: "🚫", text: "Advertisements or banners" },
                { emoji: "🚫", text: "Screenshots or documents" },
                { emoji: "🚫", text: "Seed packets or soil photos" },
                { emoji: "🚫", text: "Animals or people" },
                { emoji: "🚫", text: "Blurry or very dark images" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2.5">
                  <span className="text-sm shrink-0">{item.emoji}</span>
                  <p className="text-xs text-gray-500">{item.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}