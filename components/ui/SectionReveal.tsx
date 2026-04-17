"use client";
import { useEffect, useRef, useState } from "react";

type Variant = "fadeUp" | "fadeDown" | "fadeLeft" | "fadeRight" | "zoomIn" | "flipUp";

interface Props {
  children: React.ReactNode;
  variant?:   Variant;
  delay?:     number;
  duration?:  number;
  threshold?: number;
  className?: string;
}

const TRANSFORMS: Record<Variant, { from: string; to: string }> = {
  fadeUp:   { from: "translateY(52px) scale(.97)", to: "translateY(0) scale(1)" },
  fadeDown: { from: "translateY(-40px) scale(.97)", to: "translateY(0) scale(1)" },
  fadeLeft: { from: "translateX(-60px) scale(.97)", to: "translateX(0) scale(1)" },
  fadeRight:{ from: "translateX(60px) scale(.97)",  to: "translateX(0) scale(1)" },
  zoomIn:   { from: "scale(.88)",                   to: "scale(1)" },
  flipUp:   { from: "perspective(800px) rotateX(18deg) translateY(40px)", to: "perspective(800px) rotateX(0deg) translateY(0)" },
};

export default function SectionReveal({
  children,
  variant   = "fadeUp",
  delay     = 0,
  duration  = 700,
  threshold = 0.12,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Always start hidden — no sessionStorage, no SSR mismatch
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Bidirectional: show when entering, hide when leaving
        setVisible(entry.isIntersecting);
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { from, to } = TRANSFORMS[variant];

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity:    visible ? 1 : 0,
        transform:  visible ? to : from,
        transition: `opacity ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms, transform ${duration}ms cubic-bezier(.22,1,.36,1) ${delay}ms`,
        willChange: "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}
