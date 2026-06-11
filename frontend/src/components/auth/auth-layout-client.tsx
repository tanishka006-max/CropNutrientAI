"use client";

import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";
import type { ReactNode } from "react";

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  size: Math.random() * 14 + 6,
  left: Math.random() * 100,
  delay: Math.random() * 8,
  duration: Math.random() * 10 + 12,
}));

const STATS = [
  { value: "92.4%", label: "Model Accuracy" },
  { value: "3",     label: "Crops Supported" },
  { value: "5+",    label: "Deficiencies Detected" },
  { value: "5",     label: "Indian Languages" },
];

const FEATURES = [
  { icon: "🔬", text: "Grad-CAM Visual Explainability" },
  { icon: "⚡", text: "Real-time AI Inference" },
  { icon: "📱", text: "Mobile & Offline Ready" },
  { icon: "🌾", text: "Covers Rice, Wheat & Maize" },
];

export function AuthLayoutClient({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [typedText, setTypedText] = useState("");
  const fullText = "Smarter Farming, Healthier Crops";

  useEffect(() => {
    setMounted(true);
    let i = 0;
    const timer = setInterval(() => {
      if (i <= fullText.length) {
        setTypedText(fullText.slice(0, i));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 60);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex">
      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 flex-col justify-between gradient-bg p-12 relative overflow-hidden">
        {mounted && PARTICLES.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}

        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="absolute top-1/2 right-8 w-32 h-32 rounded-full bg-white/5" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 glow-green">
            <Leaf className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="font-bold text-xl text-white leading-tight">CropNutrient AI</p>
            <p className="text-xs text-white/60">Agricultural Intelligence Platform</p>
          </div>
        </div>

        {/* Hero text */}
        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-white leading-tight min-h-[6rem]">
              {typedText}
              <span className="typing" />
            </h1>
            <p className="mt-4 text-white/75 text-base leading-relaxed max-w-sm">
              AI-powered nutrient deficiency detection for Indian farmers and agronomists.
              Upload a leaf image — get instant diagnosis.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {STATS.map(({ value, label }) => (
              <div key={label} className="glass rounded-2xl px-4 py-3">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-xs text-white/60 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {FEATURES.map(({ icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <span className="text-lg">{icon}</span>
                <span className="text-sm text-white/80">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          Powered by ResNet50 · Grad-CAM · FastAPI · AWS SageMaker
        </p>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex flex-1 items-center justify-center p-8 bg-gradient-to-br from-gray-50 to-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600">
              <Leaf className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">CropNutrient AI</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
