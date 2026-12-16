"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

export default function AnnouncementBar({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  const path = usePathname();
  const key = `tgr_announce_${text.length}_${text.slice(0, 12)}`;

  useEffect(() => {
    try { setShow(localStorage.getItem(key) !== "1"); } catch { setShow(true); }
  }, [key]);

  if (!show || path.startsWith("/admin") || path.startsWith("/360/visites/")) return null;
  const dismiss = () => { setShow(false); try { localStorage.setItem(key, "1"); } catch { /* ignoré */ } };

  return (
    <div className="fixed bottom-5 left-5 z-[90] max-w-[min(520px,calc(100vw-7rem))] flex items-center gap-3 pl-5 pr-2 py-2 rounded-full shadow-2xl text-sm"
      style={{ background: "#1C0505", color: "#F5E6C8", border: "1px solid rgba(201,162,39,.45)" }} role="status">
      <Link href="/fan-experience-2030" onClick={dismiss} className="truncate hover:underline">{text}</Link>
      <button onClick={dismiss} className="p-1.5 rounded-full hover:bg-white/10 flex-shrink-0" aria-label="Fermer l'annonce"><X size={14} /></button>
    </div>
  );
}
