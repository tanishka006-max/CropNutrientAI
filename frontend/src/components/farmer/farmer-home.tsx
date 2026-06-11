"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, CheckCircle, ArrowRight, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileUpload } from "@/components/upload/mobile-upload";
import { CROPS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { CropType } from "@/types/analysis.types";

type Step = 1 | 2 | 3;

export function FarmerHome() {
  const [step, setStep] = useState<Step>(1);
  const [selectedCrop, setSelectedCrop] = useState<CropType | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white px-4 pb-24 pt-8">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 shadow-lg">
          <Leaf className="h-7 w-7 text-white" />
        </div>
        <h1 className="text-xl font-bold text-gray-900">Crop Doctor</h1>
        <p className="mt-1 text-sm text-gray-500">3 easy steps to diagnose your crop</p>
      </div>

      {/* Step Indicator */}
      <div className="mb-8 flex items-center justify-center gap-2">
        {([1, 2, 3] as Step[]).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-all",
                step === s
                  ? "bg-primary-600 text-white shadow-md"
                  : step > s
                  ? "bg-green-500 text-white"
                  : "bg-gray-200 text-gray-500"
              )}
            >
              {step > s ? <CheckCircle className="h-4 w-4" /> : s}
            </div>
            {s < 3 && <div className={cn("h-0.5 w-8", step > s ? "bg-green-400" : "bg-gray-200")} />}
          </div>
        ))}
      </div>

      {/* Steps */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h2 className="text-center text-base font-semibold text-gray-900">Select Your Crop</h2>
            <div className="grid grid-cols-3 gap-3">
              {CROPS.map((crop) => (
                <button
                  key={crop.value}
                  onClick={() => { setSelectedCrop(crop.value as CropType); setStep(2); }}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-2xl border-2 p-5 transition-all active:scale-95",
                    "border-gray-200 bg-white hover:border-primary-400 hover:bg-primary-50 shadow-sm"
                  )}
                >
                  <span className="text-3xl">{crop.icon}</span>
                  <span className="text-xs font-semibold text-gray-800">{crop.label.split(" ")[0]}</span>
                  <span className="text-xs text-gray-500">{crop.hindiLabel ?? ""}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && selectedCrop && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <h2 className="text-center text-base font-semibold text-gray-900">Take a Leaf Photo</h2>
            <p className="text-center text-sm text-gray-500">
              Point camera at a clear leaf. Good lighting helps!
            </p>
            <div className="rounded-2xl bg-amber-50 border border-amber-100 px-4 py-3 text-sm text-amber-800">
              📸 <strong>Tip:</strong> Take photo in sunlight. Avoid shadows on the leaf.
            </div>
            <MobileUpload
              cropType={selectedCrop}
              onFileSelect={() => setStep(3)}
            />
            <Button variant="ghost" onClick={() => setStep(1)} className="w-full text-gray-500">
              ← Change crop
            </Button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col items-center gap-6 py-8 text-center"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Analyzing…</h2>
              <p className="mt-2 text-sm text-gray-500">AI is examining your leaf image. This takes about 5 seconds.</p>
            </div>
            <Button size="lg" className="w-full gap-2">
              View Result <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
