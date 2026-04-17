"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";

const MoroccoMap = dynamic(() => import("@/components/map/MoroccoMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center" style={{ background: "#1C0505" }}>
      <div className="text-center">
        <div className="w-12 h-12 border-2 rounded-full animate-spin mx-auto mb-3" style={{ borderColor: "rgba(201,162,39,.2)", borderTopColor: "#C9A227" }} />
        <p className="text-sm font-medium" style={{ color: "rgba(201,162,39,.7)" }}>Chargement de la carte…</p>
      </div>
    </div>
  ),
});

const GOLD = "#C9A227";
const WINE = "#1C0505";

export default function CartePage() {
  const [isAdmin, setIsAdmin]     = useState(false);
  const [adminMode, setAdminMode] = useState(false);

  // Read user role from localStorage (set by Navbar auth)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("tg_user");
      if (raw) {
        const u = JSON.parse(raw);
        setIsAdmin(u?.role === "admin");
      }
    } catch {}
  }, []);

  return (
    <div className="flex flex-col" style={{ height: "100vh", background: WINE }}>

      {/* ── Top bar ── */}
      <div
        className="flex-shrink-0 flex items-center justify-between px-5 py-2.5 z-10"
        style={{
          background: WINE,
          borderBottom: "1px solid rgba(201,162,39,.2)",
          paddingTop: "calc(85px + 0.625rem)",
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-base font-black tracking-wide" style={{ color: GOLD, fontFamily: "var(--font-display)" }}>
            Carte Interactive — Maroc
          </span>
          <span className="text-[10px] px-2.5 py-1 rounded-full font-bold" style={{ background: "rgba(201,162,39,.12)", color: GOLD, border: "1px solid rgba(201,162,39,.25)" }}>
            ESRI · OSM · 5 couches
          </span>
        </div>

        {/* Admin toggle — visible only if role === "admin" */}
        {isAdmin && (
          <button
            onClick={() => setAdminMode(m => !m)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
            style={adminMode
              ? { background: "rgba(201,162,39,.2)", color: GOLD, border: "1px solid rgba(201,162,39,.4)" }
              : { background: "rgba(255,255,255,.06)", color: "rgba(245,230,200,.5)", border: "1px solid rgba(255,255,255,.1)" }
            }
          >
            {adminMode ? "🔓 Mode Admin ON" : "⚙️ Mode Admin OFF"}
          </button>
        )}
      </div>

      {/* ── Map full height ── */}
      <div className="flex-1 overflow-hidden" style={{ position: "relative", zIndex: 0, isolation: "isolate" }}>
        <MoroccoMap adminMode={adminMode} compact={false} />
      </div>
    </div>
  );
}
