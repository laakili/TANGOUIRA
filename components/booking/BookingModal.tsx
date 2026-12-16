"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { X, Calendar, Users, Clock, CheckCircle2, Loader2, Mail, Phone, User, MessageSquare } from "lucide-react";
import { api, toast, fmtMAD } from "@/lib/client/api";
import { useSession } from "@/lib/client/session";
import type { ReservationType } from "@/lib/types";

export interface BookingTarget {
  type: ReservationType;
  itemId: string;
  itemName: string;
  unitPrice: number;
  subtitle?: string;
  image?: string;
  maxGuests?: number;
}

const UNIT: Record<ReservationType, string> = {
  hebergement: "nuit", activite: "personne", restaurant: "couvert (estimation)", transport: "jour / trajet", fan_pack: "pack", itineraire: "personne",
};
const TIMES: Partial<Record<ReservationType, string[]>> = {
  restaurant: ["12:00", "12:30", "13:00", "13:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"],
  transport: ["06:00", "07:00", "08:00", "09:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00"],
  activite: ["08:00", "09:00", "10:00", "14:00", "16:00"],
};

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 86_400_000).toISOString().slice(0, 10);
const inputCls = "w-full pl-9 pr-3 py-2.5 rounded-xl text-sm text-moroccan-800 outline-none border border-moroccan-200 focus:border-primary bg-white";

function Labeled({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-moroccan-700 mb-1.5">{label}</span>
      <span className="relative block">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-moroccan-400">{icon}</span>
        {children}
      </span>
    </label>
  );
}

export function BookingModal({ target, onClose }: { target: BookingTarget; onClose: () => void }) {
  const { user } = useSession();
  const minDate = addDays(today(), 2);
  const [form, setForm] = useState({
    startDate: minDate, endDate: addDays(minDate, 3), guests: target.type === "fan_pack" ? 1 : 2, units: 1,
    time: TIMES[target.type]?.[target.type === "restaurant" ? 6 : 2] ?? "", customerName: "", email: "", phone: "", notes: "",
  });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ ref: string; total: number; status: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (user) setForm((f) => ({ ...f, customerName: f.customerName || user.name, email: f.email || user.email, phone: f.phone || user.phone || "" }));
  }, [user]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);

  const nights = Math.max(0, Math.round((Date.parse(form.endDate) - Date.parse(form.startDate)) / 86_400_000));
  const isRoute = target.itemId.startsWith("route:");
  const total = useMemo(() => {
    const units = target.type === "hebergement" ? nights : target.type === "transport" && !isRoute ? form.units : form.guests;
    return Math.round(target.unitPrice * units * (target.type === "hebergement" && form.guests > 2 ? 1.4 : 1));
  }, [target, nights, form.units, form.guests, isRoute]);

  const set = (k: keyof typeof form, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (target.type === "hebergement" && nights < 1) { toast.error("La date de départ doit suivre la date d'arrivée"); return; }
    setBusy(true);
    try {
      const r = await api<{ ref: string; total: number; status: string }>("/api/reservations", {
        body: {
          type: target.type, itemId: target.itemId, startDate: form.startDate,
          endDate: target.type === "hebergement" ? form.endDate : undefined,
          guests: form.guests, units: form.units, time: form.time || undefined,
          customerName: form.customerName, email: form.email, phone: form.phone, notes: form.notes,
        },
      });
      setDone(r);
    } catch (err) { toast.error((err as Error).message); } finally { setBusy(false); }
  };

  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={`Réserver ${target.itemName}`} className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/90 text-moroccan-700 hover:bg-white" aria-label="Fermer"><X size={16} /></button>

        {target.image && (
          <div className="relative h-32 overflow-hidden rounded-t-3xl">
            <img src={target.image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-3 left-5 right-12 text-white">
              <div className="font-bold leading-tight">{target.itemName}</div>
              {target.subtitle && <div className="text-xs text-white/75">{target.subtitle}</div>}
            </div>
          </div>
        )}

        {done ? (
          <div className="p-8 text-center">
            <CheckCircle2 size={48} className="mx-auto mb-3 text-vert" />
            <h2 className="text-2xl font-black text-moroccan-black mb-1" style={{ fontFamily: "var(--font-display)" }}>
              {done.status === "confirmé" ? "Réservation confirmée !" : "Demande enregistrée !"}
            </h2>
            <p className="text-moroccan-600 text-sm mb-5">
              {done.status === "confirmé" ? "Votre table est réservée." : "Notre équipe confirme la disponibilité sous 24 h."} Un récapitulatif est envoyé à <b>{form.email}</b>.
            </p>
            <div className="inline-flex flex-col items-center px-6 py-4 rounded-2xl mb-6" style={{ background: "#FDF8EE", border: "1px solid #EBD9AE" }}>
              <span className="text-xs uppercase tracking-widest text-moroccan-600">Référence</span>
              <span className="text-2xl font-black text-primary tracking-wider">{done.ref}</span>
              <span className="text-sm font-semibold text-moroccan-800 mt-1">{fmtMAD(done.total)}</span>
            </div>
            <div className="flex gap-2 justify-center">
              {user ? <Link href="/profil?tab=reservations" onClick={onClose} className="btn-primary px-5 py-2.5 text-sm">Mes réservations</Link>
                : <Link href={`/reservation?ref=${done.ref}&email=${encodeURIComponent(form.email)}`} onClick={onClose} className="btn-primary px-5 py-2.5 text-sm">Suivre ma réservation</Link>}
              <button onClick={onClose} className="px-5 py-2.5 rounded-xl border border-moroccan-200 text-sm text-moroccan-700">Fermer</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="p-6 space-y-4">
            {!target.image && <h2 className="text-xl font-black text-moroccan-black pr-8" style={{ fontFamily: "var(--font-display)" }}>{target.itemName}</h2>}
            <div className="grid grid-cols-2 gap-3">
              <Labeled label={target.type === "hebergement" ? "Arrivée" : "Date"} icon={<Calendar size={14} />}>
                <input type="date" required min={minDate} value={form.startDate} onChange={(e) => { set("startDate", e.target.value); if (form.endDate <= e.target.value) set("endDate", addDays(e.target.value, 1)); }} className={inputCls} />
              </Labeled>
              {target.type === "hebergement" ? (
                <Labeled label="Départ" icon={<Calendar size={14} />}>
                  <input type="date" required min={addDays(form.startDate, 1)} value={form.endDate} onChange={(e) => set("endDate", e.target.value)} className={inputCls} />
                </Labeled>
              ) : TIMES[target.type] ? (
                <Labeled label="Heure" icon={<Clock size={14} />}>
                  <select value={form.time} onChange={(e) => set("time", e.target.value)} className={inputCls}>{TIMES[target.type]!.map((t) => <option key={t}>{t}</option>)}</select>
                </Labeled>
              ) : <div />}
              <Labeled label={target.type === "fan_pack" ? "Nombre de packs" : target.type === "restaurant" ? "Couverts" : isRoute ? "Passagers" : "Voyageurs"} icon={<Users size={14} />}>
                <input type="number" min={1} max={target.maxGuests ?? 20} required value={form.guests} onChange={(e) => set("guests", Number(e.target.value))} className={inputCls} />
              </Labeled>
              {target.type === "transport" && !isRoute && (
                <Labeled label="Jours / trajets" icon={<Clock size={14} />}>
                  <input type="number" min={1} max={30} value={form.units} onChange={(e) => set("units", Number(e.target.value))} className={inputCls} />
                </Labeled>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-moroccan-100">
              <Labeled label="Nom complet" icon={<User size={14} />}><input required minLength={2} value={form.customerName} onChange={(e) => set("customerName", e.target.value)} className={inputCls} autoComplete="name" /></Labeled>
              <Labeled label="Email" icon={<Mail size={14} />}><input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} autoComplete="email" /></Labeled>
              <Labeled label="Téléphone" icon={<Phone size={14} />}><input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} autoComplete="tel" placeholder="+212 6…" /></Labeled>
              <Labeled label="Demande particulière" icon={<MessageSquare size={14} />}><input value={form.notes} onChange={(e) => set("notes", e.target.value)} className={inputCls} placeholder="Allergie, arrivée tardive…" /></Labeled>
            </div>

            <div className="rounded-2xl p-4 flex items-center justify-between" style={{ background: "#FDF8EE", border: "1px solid #EBD9AE" }}>
              <div className="text-xs text-moroccan-600">
                {fmtMAD(target.unitPrice)} / {isRoute ? "passager" : UNIT[target.type]}
                {target.type === "hebergement" && <> × {nights} nuit{nights > 1 ? "s" : ""}{form.guests > 2 && " (+40 % chambre supplémentaire)"}</>}
                {(target.type === "activite" || target.type === "restaurant" || target.type === "fan_pack" || target.type === "itineraire") && <> × {form.guests}</>}
                {target.type === "transport" && <> × {isRoute ? form.guests : form.units}</>}
              </div>
              <div className="text-xl font-black text-moroccan-black">{fmtMAD(total)}</div>
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full justify-center py-3">
              {busy ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
              {target.type === "restaurant" ? "Réserver la table" : "Confirmer la réservation"}
            </button>
            <p className="text-[11px] text-center text-moroccan-500">Paiement sur place ou à la confirmation · Annulation gratuite jusqu&apos;à 48 h avant</p>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}

export function BookButton({ target, children, className = "btn-primary px-4 py-2 text-sm" }: { target: BookingTarget; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{children}</button>
      {open && <BookingModal target={target} onClose={() => setOpen(false)} />}
    </>
  );
}
