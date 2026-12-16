"use client";
import { useEffect, useState } from "react";
import { Search, Loader2, Calendar, Users, MapPin } from "lucide-react";
import { api, fmtMAD, fmtDate } from "@/lib/client/api";
import type { Reservation } from "@/lib/types";

const STATUS_COLOR: Record<string, string> = { "confirmé": "#1E6B5A", "en attente": "#A07A22", "annulé": "#9B2419", "terminé": "#6B5D50" };

export default function ReservationLookup() {
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Reservation | null>(null);
  const [err, setErr] = useState("");

  const lookup = async (r = ref, m = email) => {
    setBusy(true); setErr(""); setRes(null);
    try { setRes(await api<Reservation>(`/api/reservations?ref=${encodeURIComponent(r)}&email=${encodeURIComponent(m)}`)); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const r = p.get("ref"), m = p.get("email");
    if (r && m) { setRef(r); setEmail(m); lookup(r, m); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-cream pt-28 pb-16 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-black text-moroccan-black mb-2 text-center" style={{ fontFamily: "var(--font-display)" }}>Suivre ma réservation</h1>
        <p className="text-moroccan-600 text-sm text-center mb-8">Saisissez la référence reçue par email (ex. TGR-H10512) et votre adresse email.</p>
        <form onSubmit={(e) => { e.preventDefault(); lookup(); }} className="bg-white rounded-2xl p-5 border border-moroccan-200 flex flex-col sm:flex-row gap-3">
          <input required value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="Référence" className="flex-1 px-3 py-2.5 rounded-xl border border-moroccan-200 text-sm outline-none focus:border-primary" />
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="flex-1 px-3 py-2.5 rounded-xl border border-moroccan-200 text-sm outline-none focus:border-primary" />
          <button className="btn-primary px-5 py-2.5 text-sm justify-center" disabled={busy}>{busy ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />} Rechercher</button>
        </form>
        {err && <p className="mt-4 text-sm text-center text-primary">{err}</p>}
        {res && (
          <div className="mt-6 bg-white rounded-2xl p-6 border border-moroccan-200">
            <div className="flex items-center justify-between mb-4">
              <span className="font-black text-primary text-lg">{res.ref}</span>
              <span className="text-xs font-bold px-3 py-1 rounded-full text-white capitalize" style={{ background: STATUS_COLOR[res.status] }}>{res.status}</span>
            </div>
            <h2 className="font-bold text-moroccan-800 text-lg">{res.itemName}</h2>
            <div className="grid grid-cols-2 gap-3 mt-4 text-sm text-moroccan-700">
              <span className="flex items-center gap-2"><Calendar size={14} /> {fmtDate(res.startDate)}{res.endDate && ` → ${fmtDate(res.endDate)}`}{res.time && ` · ${res.time}`}</span>
              <span className="flex items-center gap-2"><Users size={14} /> {res.guests} personne(s)</span>
              {res.city && <span className="flex items-center gap-2"><MapPin size={14} /> {res.city}</span>}
              <span className="font-bold text-moroccan-black">{fmtMAD(res.total)} · paiement {res.paymentStatus}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
