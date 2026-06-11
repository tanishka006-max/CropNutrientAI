"use client";

import { motion } from "framer-motion";
import { Calendar, CheckCircle2, Clock, Circle } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const EVENTS = [
  { month: "Jun", label: "Kharif Sowing",  crop: "Rice / Maize",   status: "done",     color: "#2D7A4F" },
  { month: "Aug", label: "Nutrient Check",  crop: "All crops",      status: "active",   color: "#F59E0B" },
  { month: "Sep", label: "Kharif Harvest",  crop: "Rice",           status: "upcoming", color: "#3A9E8F" },
  { month: "Nov", label: "Rabi Sowing",     crop: "Wheat",          status: "upcoming", color: "#6366F1" },
];

const STATUS_ICON = {
  done:     <CheckCircle2 className="h-3 w-3 text-green-600" />,
  active:   <Circle className="h-3 w-3 text-amber-500 fill-amber-500" />,
  upcoming: <Clock className="h-3 w-3 text-gray-400" />,
};

const STATUS_BADGE: Record<string, string> = {
  done:     "bg-green-100 text-green-700",
  active:   "bg-amber-100 text-amber-700",
  upcoming: "bg-gray-100 text-gray-500",
};

export function SeasonalCalendar() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-teal-600" />
          Seasonal Calendar
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Season progress */}
        <div className="mb-4">
          <div className="flex justify-between text-[10px] text-gray-400 mb-1.5">
            <span>Kharif Season</span>
            <span>45% complete</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-primary-500 to-teal-500"
              initial={{ width: 0 }}
              animate={{ width: "45%" }}
              transition={{ duration: 1.2, delay: 0.3 }}
            />
          </div>
        </div>

        <div className="space-y-3">
          {EVENTS.map((ev, i) => (
            <motion.div
              key={ev.label}
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i + 0.2 }}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-[9px] font-bold"
                style={{ backgroundColor: ev.color }}
              >
                {ev.month}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800">{ev.label}</p>
                <p className="text-[10px] text-gray-400">{ev.crop}</p>
              </div>
              <span className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[ev.status]}`}>
                {STATUS_ICON[ev.status as keyof typeof STATUS_ICON]}
                {ev.status.charAt(0).toUpperCase() + ev.status.slice(1)}
              </span>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
