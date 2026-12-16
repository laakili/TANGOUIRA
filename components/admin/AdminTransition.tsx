"use client";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Wraps admin page content with a smooth slide+fade transition.
 * Each route change triggers: exit (old page) → enter (new page).
 */
export default function AdminTransition({ children }: { children: React.ReactNode }) {
  const pathname       = usePathname();
  const prefersReduced = useReducedMotion();

  if (prefersReduced) return <>{children}</>;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, x: 18, scale: 0.99 }}
        animate={{ opacity: 1, x: 0,  scale: 1    }}
        exit={{    opacity: 0, x: -12, scale: 0.98 }}
        transition={{
          type:      "spring",
          damping:   26,
          stiffness: 200,
          mass:      0.8,
        }}
        style={{ height: "100%", display: "flex", flexDirection: "column" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
