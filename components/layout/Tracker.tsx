"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const send = (body: object) => {
  const data = JSON.stringify(body);
  if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([data], { type: "text/plain" }));
  else fetch("/api/track", { method: "POST", body: data, keepalive: true }).catch(() => {});
};

/** Mesure d'audience anonyme : une visite = une session d'onglet, un visiteur = un navigateur par jour. */
export default function Tracker() {
  const path = usePathname();

  useEffect(() => {
    if (!path || path.startsWith("/admin")) return;
    try {
      const day = new Date().toISOString().slice(0, 10);
      const newVisitor = localStorage.getItem("tgr_v") !== day;
      if (newVisitor) localStorage.setItem("tgr_v", day);
      const pages = Number(sessionStorage.getItem("tgr_p") ?? "0") + 1;
      sessionStorage.setItem("tgr_p", String(pages));
      if (pages === 1) sessionStorage.setItem("tgr_s", String(Date.now()));
      send({ t: "view", path, ref: pages === 1 ? document.referrer : "", newSession: pages === 1, newVisitor, sessionPages: pages });
    } catch { /* stockage indisponible : pas de mesure */ }
  }, [path]);

  useEffect(() => {
    const end = () => {
      try {
        const start = Number(sessionStorage.getItem("tgr_s"));
        if (start && !sessionStorage.getItem("tgr_e")) {
          sessionStorage.setItem("tgr_e", "1");
          send({ t: "end", duration: (Date.now() - start) / 1000 });
        }
      } catch { /* ignoré */ }
    };
    window.addEventListener("pagehide", end);
    return () => window.removeEventListener("pagehide", end);
  }, []);

  return null;
}
