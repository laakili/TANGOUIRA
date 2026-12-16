"use client";
import { useRef } from "react";
import { motion, useInView, useReducedMotion, type Variants } from "framer-motion";

type Variant = "fadeUp" | "fadeDown" | "fadeLeft" | "fadeRight" | "zoomIn" | "flipUp";

interface Props {
  children: React.ReactNode;
  variant?:   Variant;
  delay?:     number;   // ms
  duration?:  number;   // ms
  threshold?: number;   // 0-1
  className?: string;
}

const VARIANTS: Record<Variant, Variants> = {
  fadeUp:    { hidden: { opacity: 0, y: 52,  scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1 } },
  fadeDown:  { hidden: { opacity: 0, y: -40, scale: 0.97 }, visible: { opacity: 1, y: 0, scale: 1 } },
  fadeLeft:  { hidden: { opacity: 0, x: -60, scale: 0.97 }, visible: { opacity: 1, x: 0, scale: 1 } },
  fadeRight: { hidden: { opacity: 0, x: 60,  scale: 0.97 }, visible: { opacity: 1, x: 0, scale: 1 } },
  zoomIn:    { hidden: { opacity: 0, scale: 0.88 },          visible: { opacity: 1, scale: 1 } },
  flipUp:    {
    hidden:  { opacity: 0, rotateX: 18, y: 40, perspective: 800 },
    visible: { opacity: 1, rotateX: 0,  y: 0,  perspective: 800 },
  },
};

export default function SectionReveal({
  children,
  variant   = "fadeUp",
  delay     = 0,
  duration  = 700,
  threshold = 0.12,
  className = "",
}: Props) {
  const ref            = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  // Bidirectional — hide when leaving viewport, show when entering
  const isInView = useInView(ref, { amount: threshold, once: false });

  const transition = prefersReduced
    ? { duration: 0.01 }
    : {
        type:      "spring" as const,
        damping:   22,
        stiffness: 90,
        delay:     delay / 1000,
        // exit is faster than enter (UX guideline: exit ~60% of enter duration)
        ...(isInView ? {} : { duration: (duration * 0.6) / 1000 }),
      };

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={VARIANTS[variant]}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      transition={transition}
      style={{ willChange: "opacity, transform" }}
    >
      {children}
    </motion.div>
  );
}
