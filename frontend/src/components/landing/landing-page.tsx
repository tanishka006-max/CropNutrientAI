"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Leaf, Zap, Shield, Globe, BarChart3, Camera,
  ArrowRight, ChevronDown, CheckCircle, Star,
  Microscope, TrendingUp, Users, Award,
  Sprout, FlaskConical, CloudSun, MapPin,
} from "lucide-react";

/* ── Particle ─────────────────────────────────────────────────────── */
function Particle({ x, y, size, delay, duration }: { x: number; y: number; size: number; delay: number; duration: number }) {
  return (
    <motion.div
      className="absolute rounded-full bg-white/10 pointer-events-none"
      style={{ left: `${x}%`, width: size, height: size }}
      initial={{ top: "110%", opacity: 0 }}
      animate={{ top: `${y}%`, opacity: [0, 0.6, 0.6, 0] }}
      transition={{ delay, duration, repeat: Infinity, ease: "linear" }}
    />
  );
}

/* ── Animated counter ─────────────────────────────────────────────── */
function Counter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const dur = 1800, steps = 80, inc = target / steps;
    let c = 0;
    const t = setInterval(() => {
      c += inc;
      if (c >= target) { setCount(target); clearInterval(t); }
      else setCount(Math.floor(c));
    }, dur / steps);
    return () => clearInterval(t);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString("en-IN")}{suffix}</span>;
}

/* ── Section fade-in ──────────────────────────────────────────────── */
function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  x: Math.random() * 100,
  y: Math.random() * 90,
  size: Math.random() * 8 + 4,
  delay: Math.random() * 4,
  duration: Math.random() * 8 + 8,
}));

const FEATURES = [
  {
    icon: Camera,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
    title: "AI Image Analysis",
    desc: "Upload a leaf photo — our ResNet50 model detects 7 nutrient deficiencies with 92%+ accuracy in seconds.",
  },
  {
    icon: Microscope,
    color: "text-teal-500",
    bg: "bg-teal-50",
    title: "Grad-CAM Explainability",
    desc: "See exactly which leaf region triggered the diagnosis with visual heatmaps for full transparency.",
  },
  {
    icon: FlaskConical,
    color: "text-purple-500",
    bg: "bg-purple-50",
    title: "Soil Health Tracking",
    desc: "Monitor N, P, K, Zn, Fe levels across your region with animated trend analysis and alerts.",
  },
  {
    icon: CloudSun,
    color: "text-sky-500",
    bg: "bg-sky-50",
    title: "Weather Integration",
    desc: "Real-time weather data shows fertilizer absorption risk and optimal spray windows for your crop.",
  },
  {
    icon: Globe,
    color: "text-indigo-500",
    bg: "bg-indigo-50",
    title: "Regional Alerts",
    desc: "State-level deficiency outbreak tracking across Punjab, Haryana, Maharashtra, Tamil Nadu & more.",
  },
  {
    icon: BarChart3,
    color: "text-rose-500",
    bg: "bg-rose-50",
    title: "Analytics Dashboard",
    desc: "Weekly & monthly trend charts, crop-wise breakdowns, and model performance metrics at a glance.",
  },
];

const STATS = [
  { icon: Microscope, value: 12847, suffix: "+", label: "Diagnoses Made" },
  { icon: Users,      value: 3291,  suffix: "+", label: "Active Farmers" },
  { icon: Award,      value: 92,    suffix: "%",  label: "Model Accuracy" },
  { icon: MapPin,     value: 18,    suffix: "",   label: "States Covered" },
];

const HOW_IT_WORKS = [
  { step: "01", icon: Camera,    title: "Upload Leaf Photo",     desc: "Take a photo of the affected leaf using your phone or camera." },
  { step: "02", icon: Zap,       title: "AI Analyzes Instantly", desc: "ResNet50 processes the image and identifies deficiency type + severity." },
  { step: "03", icon: Shield,    title: "Get Expert Report",     desc: "Receive a detailed report with recommended fertilizers and treatment plan." },
  { step: "04", icon: Sprout,    title: "Healthier Crops",       desc: "Apply the recommendations and track improvement with our monitoring tools." },
];

const TESTIMONIALS = [
  { name: "Ramesh Patil",  role: "Farmer, Maharashtra",   text: "Zinc deficiency in my rice crop detected in 10 seconds. Saved me ₹40,000 in losses.", rating: 5 },
  { name: "Dr. Anita Roy", role: "Agronomist, ICAR",      text: "The Grad-CAM visualizations make it easy to explain diagnoses to farmers. Outstanding tool.", rating: 5 },
  { name: "Vijay Sharma",  role: "Farmer, Punjab",        text: "Used it for my wheat field. Accurate nitrogen deficiency diagnosis, improved yield by 18%.", rating: 5 },
];

const CROPS = ["Rice 🌾", "Wheat 🌿", "Maize 🌽", "Tomato 🍅", "Potato 🥔", "Cotton 🌱"];

export function LandingPage() {
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, -60]);
  const [activeCrop, setActiveCrop] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setActiveCrop((c) => (c + 1) % CROPS.length), 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* ── Navbar ─────────────────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-gray-100"
      >
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center shadow">
            <Leaf className="h-4 w-4 text-white" />
          </div>
          <div>
            <span className="text-sm font-bold text-gray-900">CropNutrient</span>
            <span className="text-[10px] font-semibold text-primary-600 block leading-none">AI Platform</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6">
          {["Features", "How It Works", "Stats", "Testimonials"].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`} className="text-sm text-gray-500 hover:text-gray-900 font-medium transition-colors">
              {item}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors">
            Sign in
          </Link>
          <Link href="/register">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-primary-700 transition-colors"
            >
              Get Started <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </Link>
        </div>
      </motion.nav>

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center gradient-bg overflow-hidden pt-16">
        {/* Particles */}
        {PARTICLES.map((p, i) => <Particle key={i} {...p} />)}

        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)", backgroundSize: "60px 60px" }}
        />

        <motion.div style={{ opacity: heroOpacity, y: heroY }} className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/25 px-4 py-1.5 mb-8"
          >
            <span className="h-2 w-2 rounded-full bg-green-400 live-dot" />
            <span className="text-xs font-semibold text-white/90">Powered by ResNet50 · 92.4% Accuracy</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="text-5xl md:text-7xl font-black text-white leading-tight mb-4"
          >
            Smart Crop
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-teal-300">
              Nutrition AI
            </span>
          </motion.h1>

          {/* Dynamic crop ticker */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-2 mb-6"
          >
            <span className="text-white/60 text-lg font-medium">for</span>
            <div className="h-9 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeCrop}
                  initial={{ y: 36 }}
                  animate={{ y: 0 }}
                  exit={{ y: -36 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="block text-xl font-bold text-green-300"
                >
                  {CROPS[activeCrop]}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="text-lg text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Upload a leaf photo → get instant AI diagnosis of nutrient deficiencies with Grad-CAM explainability, 
            regional alerts, soil health tracking, and expert recommendations.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          >
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 0 32px rgba(45,122,79,0.6)" }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-bold text-primary-700 shadow-xl transition-all"
              >
                <Zap className="h-5 w-5 text-primary-600" />
                Start Free Diagnosis
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </Link>
            <Link href="/login">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 backdrop-blur px-8 py-4 text-base font-semibold text-white transition-all hover:bg-white/20"
              >
                Sign In
              </motion.button>
            </Link>
          </motion.div>

          {/* Supported crops pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {["Rice", "Wheat", "Maize", "Tomato", "Potato", "Cotton"].map((c) => (
              <span key={c} className="rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-medium text-white/80">
                {c}
              </span>
            ))}
            <span className="rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-medium text-white/80">+12 more</span>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <ChevronDown className="h-6 w-6 text-white/50" />
        </motion.div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────── */}
      <section id="stats" className="py-20 bg-gray-950">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(({ icon: Icon, value, suffix, label }, i) => (
              <FadeIn key={label} delay={i * 0.1} className="text-center">
                <div className="flex h-12 w-12 mx-auto mb-3 items-center justify-center rounded-2xl bg-primary-900/40 border border-primary-700/30">
                  <Icon className="h-5 w-5 text-primary-400" />
                </div>
                <p className="text-4xl font-black text-white mb-1">
                  <Counter target={value} suffix={suffix} />
                </p>
                <p className="text-sm text-gray-400 font-medium">{label}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────────────── */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn className="text-center mb-16">
            <span className="inline-block rounded-full bg-primary-50 px-4 py-1.5 text-xs font-bold text-primary-700 uppercase tracking-wider mb-4">
              Platform Features
            </span>
            <h2 className="text-4xl font-black text-gray-900 mb-4">Everything You Need</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              From field photo to expert recommendation — complete AI-powered crop nutrition management.
            </p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <FadeIn key={f.title} delay={i * 0.08}>
                <motion.div
                  whileHover={{ y: -6, boxShadow: "0 20px 48px rgba(0,0,0,0.10)" }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl border border-gray-100 bg-white p-6 h-full"
                  style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
                >
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${f.bg}`}>
                    <f.icon className={`h-6 w-6 ${f.color}`} />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ───────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 bg-gray-50">
        <div className="max-w-5xl mx-auto px-6">
          <FadeIn className="text-center mb-16">
            <span className="inline-block rounded-full bg-teal-50 px-4 py-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider mb-4">
              How It Works
            </span>
            <h2 className="text-4xl font-black text-gray-900 mb-4">4 Simple Steps</h2>
            <p className="text-gray-500 text-lg">From field to fix in under 30 seconds.</p>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* Connector line */}
            <div className="hidden lg:block absolute top-12 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-primary-200 via-teal-200 to-indigo-200" />

            {HOW_IT_WORKS.map((step, i) => (
              <FadeIn key={step.step} delay={i * 0.12} className="relative">
                <div className="text-center">
                  <motion.div
                    whileHover={{ scale: 1.08, rotate: 5 }}
                    className="relative mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-teal-500 shadow-lg"
                  >
                    <step.icon className="h-9 w-9 text-white" />
                    <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-gray-900 text-[10px] font-black text-white flex items-center justify-center">
                      {step.step}
                    </span>
                  </motion.div>
                  <h3 className="text-sm font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{step.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────────────────── */}
      <section id="testimonials" className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <FadeIn className="text-center mb-16">
            <span className="inline-block rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-700 uppercase tracking-wider mb-4">
              Testimonials
            </span>
            <h2 className="text-4xl font-black text-gray-900 mb-4">Trusted by Farmers & Experts</h2>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <FadeIn key={t.name} delay={i * 0.1}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-gray-100 bg-white p-6"
                  style={{ boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}
                >
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} className="h-4 w-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed mb-4 italic">&ldquo;{t.text}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center">
                      <span className="text-xs font-bold text-white">{t.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-900">{t.name}</p>
                      <p className="text-[10px] text-gray-400">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────────── */}
      <section className="py-24 gradient-bg relative overflow-hidden">
        {PARTICLES.slice(0, 8).map((p, i) => <Particle key={i} {...p} />)}
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <FadeIn>
            <div className="flex h-16 w-16 mx-auto mb-6 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
              <Leaf className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-4xl font-black text-white mb-4">
              Ready to Protect Your Crops?
            </h2>
            <p className="text-white/70 text-lg mb-8">
              Join 3,291 farmers and agronomists using AI to detect deficiencies early and boost yields.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(255,255,255,0.3)" }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-base font-bold text-primary-700 shadow-xl"
                >
                  <Zap className="h-5 w-5" />
                  Start Free — No Credit Card
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </Link>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8">
              {["Free to start", "92.4% accuracy", "18 states covered"].map((item) => (
                <div key={item} className="flex items-center gap-1.5 text-white/70 text-xs font-medium">
                  <CheckCircle className="h-3.5 w-3.5 text-green-300" />
                  {item}
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="bg-gray-950 py-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-xl bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center">
              <Leaf className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-white">CropNutrient AI</span>
          </div>
          <p className="text-xs text-gray-500">
            © 2026 CropNutrient AI · Built for Indian Agriculture
          </p>
          <div className="flex gap-5">
            <Link href="/login" className="text-xs text-gray-500 hover:text-white transition-colors">Login</Link>
            <Link href="/register" className="text-xs text-gray-500 hover:text-white transition-colors">Register</Link>
            <Link href="/dashboard" className="text-xs text-gray-500 hover:text-white transition-colors">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
