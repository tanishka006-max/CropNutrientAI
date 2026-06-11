"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  numericValue?: number;
  change?: number;
  icon: LucideIcon;
  iconColor?: string;
  iconBg?: string;
  description?: string;
  index?: number;
  accent?: string;
}

function AnimatedNumber({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const duration = 1400;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [target]);

  return <>{count.toLocaleString("en-IN")}{suffix}</>;
}

export function StatCard({
  title, value, numericValue, change, icon: Icon,
  iconColor = "text-primary-600", iconBg = "bg-primary-50",
  description, index = 0, accent = "#2D7A4F",
}: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="relative rounded-2xl bg-white border border-gray-100 p-4 overflow-hidden cursor-default"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
    >
      {/* Accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, ${accent}, ${accent}88)` }}
      />

      {/* Background decoration */}
      <div
        className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-5"
        style={{ backgroundColor: accent }}
      />

      <div className="flex items-start justify-between relative">
        <div className="flex-1 min-w-0 pr-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 truncate">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900 leading-none">
            {numericValue !== undefined ? (
              <AnimatedNumber target={numericValue} />
            ) : (
              value
            )}
          </p>
          {change !== undefined && (
            <div className={cn(
              "mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
              isPositive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
            )}>
              {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {isPositive ? "+" : ""}{change}%
            </div>
          )}
          {description && <p className="mt-1 text-[10px] text-gray-400 leading-snug line-clamp-2">{description}</p>}
        </div>
        <motion.div
          initial={{ rotate: -10, scale: 0.8 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ delay: index * 0.1 + 0.3, type: "spring", stiffness: 200 }}
          className={cn("flex h-10 w-10 items-center justify-center rounded-xl shrink-0", iconBg)}
        >
          <Icon className={cn("h-5 w-5", iconColor)} />
        </motion.div>
      </div>
    </motion.div>
  );
}