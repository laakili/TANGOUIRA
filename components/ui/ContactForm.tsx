"use client";
import { useEffect, useState } from "react";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { api, toast } from "@/lib/client/api";
import { useSession } from "@/lib/client/session";

const KINDS = [
  { v: "contact", l: "Question générale" },
  { v: "support", l: "Réservation / commande" },
  { v: "partenariat", l: "Devenir partenaire" },
  { v: "presse", l: "Presse & médias" },
];
const cls = "w-full px-4 py-3 rounded-xl text-sm text-moroccan-800 outline-none border border-moroccan-200 focus:border-primary bg-white";

export default function ContactForm() {
  const { user } = useSession();
  const [f, setF] = useState({ name: "", email: "", company: "", kind: "contact", subject: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const type = p.get("type"), offre = p.get("offre");
    if (type && KINDS.some((k) => k.v === type)) setF((x) => ({ ...x, kind: type, subject: offre ? `Offre partenaire ${offre}` : x.subject }));
  }, []);
  useEffect(() => { if (user) setF((x) => ({ ...x, name: x.name || user.name, email: x.email || user.email })); }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await api("/api/contact", { body: f }); setSent(true); }
    catch (err) { toast.error((err as Error).message); } finally { setBusy(false); }
  };

  if (sent) return (
    <div className="text-center py-10">
      <CheckCircle2 size={48} className="mx-auto mb-3 text-vert" />
      <h2 className="text-2xl font-black text-moroccan-black" style={{ fontFamily: "var(--font-display)" }}>Message envoyé !</h2>
      <p className="text-moroccan-600 text-sm mt-2">Notre équipe vous répond sous 24 h ouvrées à <b>{f.email}</b>.</p>
      <button onClick={() => { setSent(false); setF({ ...f, subject: "", message: "" }); }} className="mt-5 text-sm text-primary font-semibold">Envoyer un autre message</button>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <input required minLength={2} placeholder="Nom complet" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={cls} autoComplete="name" />
        <input required type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} className={cls} autoComplete="email" />
        <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })} className={cls} aria-label="Type de demande">{KINDS.map((k) => <option key={k.v} value={k.v}>{k.l}</option>)}</select>
        <input placeholder={f.kind === "partenariat" ? "Établissement / société" : "Société (facultatif)"} required={f.kind === "partenariat"} value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} className={cls} />
      </div>
      <input required minLength={3} placeholder="Sujet" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} className={cls} />
      <textarea required minLength={10} placeholder="Votre message" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className={`${cls} min-h-[150px]`} />
      <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} className="hidden" aria-hidden />
      <button type="submit" disabled={busy} className="btn-primary px-8 py-3 justify-center w-full sm:w-auto">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Envoyer le message
      </button>
    </form>
  );
}
