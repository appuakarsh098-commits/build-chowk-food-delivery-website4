"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useToast } from "./providers";

export function Toasts() {
  const { toasts } = useToast();
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", damping: 24, stiffness: 350 }}
            className={`flex items-center gap-2.5 rounded-full px-5 py-3 text-sm font-semibold text-white shadow-pop ${
              t.tone === "error" ? "bg-[#b03030]" : t.tone === "info" ? "bg-ink" : "bg-leaf"
            }`}
          >
            {t.tone === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : t.tone === "info" ? (
              <Info className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
