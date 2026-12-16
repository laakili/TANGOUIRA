"use client";
import { useEffect, useState } from "react";
import { Heart, Share2, Printer } from "lucide-react";
import { api, toast } from "@/lib/client/api";
import { useSession, requestLogin } from "@/lib/client/session";

let favCache: Promise<{ targetType: string; targetId: string }[]> | null = null;
const loadFavs = () => (favCache ??= api<{ targetType: string; targetId: string }[]>("/api/favorites").catch(() => []));

export function FavoriteButton({ targetType, targetId, className = "", label }: { targetType: string; targetId: string; className?: string; label?: boolean }) {
  const { user } = useSession();
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!user) { setOn(false); favCache = null; return; }
    loadFavs().then((f) => setOn(f.some((x) => x.targetType === targetType && x.targetId === targetId)));
  }, [user, targetType, targetId]);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!user) { requestLogin(); toast.info("Connectez-vous pour enregistrer vos favoris"); return; }
    setOn((v) => !v);
    try {
      const r = await api<{ favorite: boolean }>("/api/favorites", { body: { targetType, targetId } });
      setOn(r.favorite);
      favCache = null;
      toast.success(r.favorite ? "Ajouté à vos favoris" : "Retiré de vos favoris");
    } catch (err) { setOn((v) => !v); toast.error((err as Error).message); }
  };

  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"} className={className}>
      <Heart size={label ? 14 : 16} className={on ? "fill-current text-rouge" : ""} style={on ? { color: "#9B2419" } : undefined} />
      {label && <span>{on ? "Favori" : "Favoris"}</span>}
    </button>
  );
}

export function ShareButton({ title, className = "", label }: { title: string; className?: string; label?: boolean }) {
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié dans le presse-papiers");
    } catch { /* partage annulé */ }
  };
  return <button type="button" onClick={share} className={className} aria-label="Partager"><Share2 size={label ? 12 : 16} />{label && <span>Partager</span>}</button>;
}

export function PrintButton({ className = "", label = "PDF" }: { className?: string; label?: string }) {
  return <button type="button" onClick={() => window.print()} className={className}><Printer size={12} /><span>{label}</span></button>;
}
