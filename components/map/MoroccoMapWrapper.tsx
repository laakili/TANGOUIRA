"use client";
import dynamic from "next/dynamic";

const MoroccoMap = dynamic(() => import("./MoroccoMap"), {
  ssr: false,
  loading: () => (
    <div
      className="w-full h-full flex items-center justify-center rounded-2xl"
      style={{ background: "#1C0505", minHeight: 400 }}
    >
      <div className="text-center">
        <div className="w-10 h-10 border-2 rounded-full animate-spin mx-auto mb-3" style={{ borderColor: "rgba(201,162,39,.2)", borderTopColor: "#C9A227" }} />
        <p className="text-sm font-medium" style={{ color: "rgba(201,162,39,.7)" }}>Chargement de la carte…</p>
      </div>
    </div>
  ),
});

export { MoroccoMap };
export default function MoroccoMapWrapper(props: { adminMode?: boolean; compact?: boolean }) {
  return <MoroccoMap {...props} />;
}
