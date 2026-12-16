"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, XCircle, Info, X } from "lucide-react";
import { toast, type ToastMsg } from "@/lib/client/api";

const TONES = {
  success: { icon: CheckCircle, bg: "#E6F3F0", color: "#1E6B5A", border: "#B8DDD5" },
  error: { icon: XCircle, bg: "#FEF1EF", color: "#9B2419", border: "#F8CCC8" },
  info: { icon: Info, bg: "#FDF8EE", color: "#8A6A1F", border: "#EBD9AE" },
};

export default function Toaster() {
  const [items, setItems] = useState<ToastMsg[]>([]);

  useEffect(() => toast.subscribe((t) => {
    setItems((s) => [...s.slice(-3), t]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== t.id)), t.tone === "error" ? 6000 : 3500);
  }), []);

  return (
    <div className="fixed bottom-5 right-5 z-[400] flex flex-col gap-2 w-[min(360px,calc(100vw-2.5rem))]" aria-live="polite">
      <AnimatePresence>
        {items.map((t) => {
          const s = TONES[t.tone];
          const Icon = s.icon;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40 }}
              className="flex items-start gap-2.5 px-4 py-3 rounded-xl text-sm shadow-lg"
              style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
              role={t.tone === "error" ? "alert" : "status"}
            >
              <Icon size={16} className="mt-0.5 flex-shrink-0" />
              <span className="flex-1 font-medium leading-snug">{t.text}</span>
              <button onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))} className="opacity-60 hover:opacity-100" aria-label="Fermer">
                <X size={14} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
