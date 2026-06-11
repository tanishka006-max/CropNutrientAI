"use client";

import { useIsOnline } from "@/hooks/use-mobile";
import { WifiOff, Wifi } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export function OfflineBanner() {
  const isOnline = useIsOnline();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: -48, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -48, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center gap-2 bg-amber-500 px-4 py-2.5 text-sm font-medium text-white"
        >
          <WifiOff className="h-4 w-4" />
          You are offline. Uploads will be queued and sent when connection resumes.
        </motion.div>
      )}
    </AnimatePresence>
  );
}
