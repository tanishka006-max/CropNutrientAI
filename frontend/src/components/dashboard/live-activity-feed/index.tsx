"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const SEED_EVENTS = [
  { id: 1,  user: "Ramesh K.",  region: "Punjab",       type: "Nitrogen",   crop: "Wheat", severity: "moderate", time: "Just now" },
  { id: 2,  user: "Priya S.",   region: "Maharashtra",  type: "Zinc",       crop: "Rice",  severity: "severe",   time: "2 min"    },
  { id: 3,  user: "Arjun M.",   region: "Tamil Nadu",   type: "Iron",       crop: "Maize", severity: "mild",     time: "5 min"    },
  { id: 4,  user: "Sunita D.",  region: "Andhra",       type: "Healthy",    crop: "Rice",  severity: "healthy",  time: "8 min"    },
];

const MORE_EVENTS = [
  { id: 5,  user: "Vijay R.",   region: "Gujarat",      type: "Potassium",  crop: "Maize", severity: "moderate", time: "Just now" },
  { id: 6,  user: "Anita B.",   region: "West Bengal",  type: "Phosphorus", crop: "Rice",  severity: "mild",     time: "Just now" },
  { id: 7,  user: "Mohan T.",   region: "Karnataka",    type: "Nitrogen",   crop: "Wheat", severity: "severe",   time: "Just now" },
];

const BADGE: Record<string, string> = {
  mild:     "bg-green-100 text-green-700",
  moderate: "bg-amber-100 text-amber-700",
  severe:   "bg-red-100 text-red-700",
  healthy:  "bg-emerald-100 text-emerald-700",
};

export function LiveActivityFeed() {
  const [events, setEvents] = useState(SEED_EVENTS);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      if (idx < MORE_EVENTS.length) {
        setEvents((prev) => [{ ...MORE_EVENTS[idx], time: "Just now" }, ...prev.slice(0, 3)]);
        setIdx((i) => i + 1);
      }
    }, 7000);
    return () => clearInterval(t);
  }, [idx]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="relative">
            <Zap className="h-4 w-4 text-indigo-600" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-green-400 live-dot" />
          </div>
          Live Activity
          <span className="ml-auto text-[10px] font-normal text-gray-400">Auto-updating</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <AnimatePresence mode="popLayout">
            {events.slice(0, 4).map((ev) => (
              <motion.div
                key={ev.id}
                layout
                initial={{ opacity: 0, y: -10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 border border-gray-100"
              >
                <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-primary-700">{ev.user.charAt(0)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-800 truncate">{ev.user}</p>
                  <p className="text-[10px] text-gray-400">{ev.region} · {ev.crop}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${BADGE[ev.severity]}`}>
                    {ev.type}
                  </span>
                  <p className="text-[9px] text-gray-400 mt-0.5">{ev.time}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}
