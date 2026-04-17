"use client";
/**
 * Shared interactive button components with mouse-tracking effects.
 * Use these everywhere across the site for consistent hover animations.
 */
import { useRef, useState } from "react";

const GOLD = "#C9A227";
const WINE = "#1C0505";

// ── Types ──────────────────────────────────────────────────────────────────────

interface Base {
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
  type?: "button" | "submit" | "reset";
}

// ── 1. FilterButton ────────────────────────────────────────────────────────────
// Pill-shaped filter / category tab. Tracks mouse position for a radial glow.
// Optional emoji/icon snaps & rotates on hover.
interface FilterButtonProps extends Base {
  active: boolean;
  icon?: string | React.ReactNode;
  label: string;
}

export function FilterButton({ active, icon, label, onClick, disabled }: FilterButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [pos, setPos]         = useState({ x: 50, y: 50 });
  const ref = useRef<HTMLButtonElement>(null);

  function onMove(e: React.MouseEvent<HTMLButtonElement>) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }

  return (
    <button
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={onMove}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "8px 14px",
        borderRadius: "999px",
        fontSize: "14px",
        fontWeight: 600,
        cursor: disabled ? "not-allowed" : "pointer",
        overflow: "hidden",
        transition: "transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s ease, color 0.15s, background 0.15s, border-color 0.15s, opacity 0.15s",
        transform: hovered && !active ? "scale(1.06) translateY(-1px)" : active ? "scale(1.03)" : "scale(1)",
        opacity: disabled ? 0.5 : 1,
        background: active
          ? `linear-gradient(135deg, ${WINE}, #3A0A0A)`
          : "white",
        color: active ? GOLD : hovered ? WINE : "#5C4A36",
        border: active
          ? `1px solid rgba(201,162,39,.6)`
          : hovered ? `1px solid rgba(201,162,39,.55)` : "1px solid #DDD0BC",
        boxShadow: active
          ? `0 4px 20px rgba(28,5,5,.3), 0 0 0 1px rgba(201,162,39,.2)`
          : hovered
            ? `0 4px 18px rgba(201,162,39,.22), 0 2px 8px rgba(28,5,5,.1)`
            : "0 1px 3px rgba(25,18,8,.06)",
      }}
    >
      {/* Mouse-tracking radial glow */}
      {hovered && !active && (
        <span
          style={{
            position: "absolute", inset: 0, pointerEvents: "none", borderRadius: "inherit",
            background: `radial-gradient(circle at ${pos.x}% ${pos.y}%, rgba(201,162,39,.18) 0%, transparent 70%)`,
          }}
        />
      )}
      {/* Icon pop */}
      {icon && (
        <span style={{
          display: "inline-block",
          transition: "transform 0.25s cubic-bezier(.34,1.56,.64,1)",
          transform: hovered ? "scale(1.3) rotate(-6deg)" : "scale(1) rotate(0deg)",
        }}>
          {icon}
        </span>
      )}
      {label}
    </button>
  );
}

// ── 2. SortButton ─────────────────────────────────────────────────────────────
// Small rectangular tab for sort options. Has a shimmer sweep on hover.
interface SortButtonProps extends Base {
  active: boolean;
  label: string;
}

export function SortButton({ active, label, onClick }: SortButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        padding: "6px 12px",
        borderRadius: "8px",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        overflow: "hidden",
        transition: "transform 0.18s cubic-bezier(.34,1.56,.64,1), box-shadow 0.18s, color 0.18s, background 0.18s, border-color 0.18s",
        transform: hovered ? "scale(1.07) translateY(-1px)" : "scale(1)",
        background: active ? "rgba(201,162,39,.15)" : hovered ? "rgba(201,162,39,.07)" : "white",
        color: active || hovered ? GOLD : "#8B7355",
        border: active ? "1px solid rgba(201,162,39,.4)" : hovered ? "1px solid rgba(201,162,39,.3)" : "1px solid #E2D4C4",
        boxShadow: hovered ? "0 3px 14px rgba(201,162,39,.18)" : active ? "0 2px 8px rgba(201,162,39,.12)" : "none",
      }}
    >
      {/* Shimmer sweep */}
      <span style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background: "linear-gradient(105deg, transparent 40%, rgba(201,162,39,.25) 50%, transparent 60%)",
        transform: hovered ? "translateX(100%)" : "translateX(-100%)",
        transition: "transform 0.45s ease",
      }} />
      {label}
    </button>
  );
}

// ── 3. ViewButton ─────────────────────────────────────────────────────────────
// Icon + label toggle (e.g. Grille / Liste). Icon pops on hover.
interface ViewButtonProps extends Base {
  active: boolean;
  icon: React.ReactNode;
  label: string;
}

export function ViewButton({ active, icon, label, onClick }: ViewButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: "8px 12px",
        borderRadius: "8px",
        fontSize: "12px",
        fontWeight: 600,
        cursor: "pointer",
        transition: "transform 0.18s cubic-bezier(.34,1.56,.64,1), background 0.18s, color 0.18s, box-shadow 0.18s",
        transform: hovered && !active ? "scale(1.05)" : "scale(1)",
        background: active ? `linear-gradient(135deg, ${WINE}, #3A0A0A)` : hovered ? "rgba(28,5,5,.06)" : "transparent",
        color: active ? GOLD : hovered ? WINE : "#8B7355",
        boxShadow: active ? `0 2px 10px rgba(28,5,5,.25)` : "none",
      }}
    >
      <span style={{
        display: "flex",
        transition: "transform 0.25s cubic-bezier(.34,1.56,.64,1)",
        transform: hovered ? "scale(1.2)" : "scale(1)",
      }}>
        {icon}
      </span>
      {label}
    </button>
  );
}

// ── 4. PillOption ─────────────────────────────────────────────────────────────
// Multi-select option pill (e.g. AI itinerary interests). Mouse-tracking glow,
// works on both light (cream) and dark backgrounds.
interface PillOptionProps extends Base {
  active: boolean;
  label: string;
  icon?: string;
  dark?: boolean; // true when background is dark/cream
}

export function PillOption({ active, label, icon, onClick, dark = false }: PillOptionProps) {
  const [hovered, setHovered] = useState(false);
  const [pos, setPos]         = useState({ x: 50, y: 50 });
  const ref = useRef<HTMLButtonElement>(null);

  function onMove(e: React.MouseEvent<HTMLButtonElement>) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }

  const bgIdle   = dark ? "rgba(245,230,200,.6)"  : "white";
  const bgHover  = dark ? "rgba(245,230,200,.85)" : "rgba(255,255,255,.9)";
  const colIdle  = dark ? "#3A2010"               : "#5C4A36";

  return (
    <button
      ref={ref}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={onMove}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "8px 14px",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: 500,
        cursor: "pointer",
        overflow: "hidden",
        transition: "transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s, color 0.15s, background 0.15s, border-color 0.15s",
        transform: hovered && !active ? "scale(1.05) translateY(-1px)" : active ? "scale(1.03)" : "scale(1)",
        background: active ? `linear-gradient(135deg, ${WINE}, #3A0A0A)` : hovered ? bgHover : bgIdle,
        color: active ? GOLD : hovered ? WINE : colIdle,
        border: active ? `1px solid rgba(201,162,39,.6)` : hovered ? `1px solid rgba(201,162,39,.45)` : "1px solid rgba(201,162,39,.25)",
        boxShadow: active
          ? `0 4px 16px rgba(28,5,5,.28)`
          : hovered ? `0 4px 16px rgba(201,162,39,.2)` : "none",
      }}
    >
      {hovered && !active && (
        <span style={{
          position: "absolute", inset: 0, pointerEvents: "none", borderRadius: "inherit",
          background: `radial-gradient(circle at ${pos.x}% ${pos.y}%, rgba(201,162,39,.2) 0%, transparent 70%)`,
        }} />
      )}
      {icon && (
        <span style={{
          display: "inline-block",
          transition: "transform 0.22s cubic-bezier(.34,1.56,.64,1)",
          transform: hovered ? "scale(1.25) rotate(-5deg)" : "scale(1)",
        }}>
          {icon}
        </span>
      )}
      {label}
    </button>
  );
}

// ── 5. IconCircleButton ───────────────────────────────────────────────────────
// Round icon button (prev/next, play, heart, etc.). Pulse ring on hover.
interface IconCircleButtonProps extends Base {
  size?: number;
  gold?: boolean; // gold variant
  "aria-label"?: string;
}

export function IconCircleButton({ children, onClick, size = 40, gold = false, disabled, "aria-label": ariaLabel }: IconCircleButtonProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: size,
        height: size,
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s, background 0.15s, border-color 0.15s, opacity 0.15s",
        transform: hovered ? "scale(1.12)" : "scale(1)",
        opacity: disabled ? 0.4 : 1,
        background: gold
          ? hovered ? GOLD : "rgba(201,162,39,.18)"
          : hovered ? "rgba(201,162,39,.2)" : "rgba(201,162,39,.12)",
        border: `1px solid ${hovered ? "rgba(201,162,39,.7)" : "rgba(201,162,39,.35)"}`,
        color: gold ? (hovered ? WINE : GOLD) : GOLD,
        boxShadow: hovered ? `0 0 0 4px rgba(201,162,39,.15), 0 4px 16px rgba(201,162,39,.2)` : "none",
      }}
    >
      {children}
    </button>
  );
}

// ── 6. GlowButton ────────────────────────────────────────────────────────────
// Primary CTA button — gold gradient with mouse-tracking inner glow.
interface GlowButtonProps extends Base {
  label: string;
  icon?: React.ReactNode;
  variant?: "gold" | "outline" | "dark";
  fullWidth?: boolean;
}

export function GlowButton({ label, icon, onClick, variant = "gold", fullWidth, disabled, type = "button" }: GlowButtonProps) {
  const [hovered, setHovered] = useState(false);
  const [pos, setPos]         = useState({ x: 50, y: 50 });
  const ref = useRef<HTMLButtonElement>(null);

  function onMove(e: React.MouseEvent<HTMLButtonElement>) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  }

  const styles = {
    gold: {
      background: `linear-gradient(135deg, ${GOLD}, #A87D1A)`,
      color: WINE,
      border: "none",
      shadow: `0 4px 20px rgba(201,162,39,.4)`,
    },
    outline: {
      background: "rgba(245,230,200,.08)",
      color: "rgba(245,230,200,.85)",
      border: "1px solid rgba(201,162,39,.45)",
      shadow: `0 4px 16px rgba(28,5,5,.2)`,
    },
    dark: {
      background: `linear-gradient(135deg, ${WINE}, #3A0A0A)`,
      color: GOLD,
      border: `1px solid rgba(201,162,39,.4)`,
      shadow: `0 4px 20px rgba(28,5,5,.35)`,
    },
  }[variant];

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={onMove}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: "10px 24px",
        borderRadius: "12px",
        fontSize: "14px",
        fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        overflow: "hidden",
        width: fullWidth ? "100%" : undefined,
        opacity: disabled ? 0.55 : 1,
        transition: "transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.2s",
        transform: hovered ? "scale(1.04) translateY(-1px)" : "scale(1)",
        boxShadow: hovered ? `${styles.shadow}, 0 8px 30px rgba(201,162,39,.15)` : styles.shadow,
        background: styles.background,
        color: styles.color,
        border: styles.border,
        backdropFilter: variant === "outline" ? "blur(12px)" : undefined,
      }}
    >
      {/* Inner glow tracking cursor */}
      {hovered && (
        <span style={{
          position: "absolute", inset: 0, pointerEvents: "none", borderRadius: "inherit",
          background: `radial-gradient(circle at ${pos.x}% ${pos.y}%, rgba(255,255,255,.22) 0%, transparent 65%)`,
        }} />
      )}
      {icon && <span style={{ display: "flex", flexShrink: 0 }}>{icon}</span>}
      {label}
    </button>
  );
}
