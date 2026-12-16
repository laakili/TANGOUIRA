"use client";
import { useEffect, useState } from "react";
import { Star, Loader2, MessageSquarePlus } from "lucide-react";
import { api, toast, fmtDate } from "@/lib/client/api";
import { useSession, requestLogin } from "@/lib/client/session";
import type { Review } from "@/lib/types";

type Data = { reviews: Review[]; summary: { count: number; average: number | null } };

export default function ReviewsSection({ targetType, targetId, title = "Avis des voyageurs" }: { targetType: Review["targetType"]; targetId: string; title?: string }) {
  const { user } = useSession();
  const [data, setData] = useState<Data | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ rating: 5, title: "", comment: "" });
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Data>(`/api/reviews?type=${targetType}&id=${targetId}`).then(setData).catch(() => setData({ reviews: [], summary: { count: 0, average: null } }));
  }, [targetType, targetId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/reviews", { body: { targetType, targetId, ...form } });
      toast.success("Merci ! Votre avis sera publié après modération.");
      setOpen(false);
      setForm({ rating: 5, title: "", comment: "" });
    } catch (err) { toast.error((err as Error).message); } finally { setBusy(false); }
  };

  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: data?.reviews.filter((r) => r.rating === n).length ?? 0 }));
  const list = showAll ? data?.reviews ?? [] : (data?.reviews ?? []).slice(0, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" id="avis">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-black text-moroccan-black" style={{ fontFamily: "var(--font-display)" }}>{title}</h2>
          {data?.summary.average && (
            <p className="flex items-center gap-2 mt-1 text-moroccan-600 text-sm">
              <span className="flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={14} className={i <= Math.round(data.summary.average!) ? "fill-current text-ochre" : "text-moroccan-200"} />)}</span>
              <b className="text-moroccan-800">{data.summary.average.toFixed(1)}</b> · {data.summary.count} avis vérifiés
            </p>
          )}
        </div>
        <button onClick={() => (user ? setOpen((o) => !o) : requestLogin())} className="btn-primary px-4 py-2 text-sm w-fit">
          <MessageSquarePlus size={15} /> Laisser un avis
        </button>
      </div>

      {open && (
        <form onSubmit={submit} className="bg-white rounded-2xl border border-moroccan-200 p-5 mb-6 space-y-3">
          <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((i) => (
              <button type="button" key={i} onMouseEnter={() => setHover(i)} onClick={() => setForm({ ...form, rating: i })} aria-label={`${i} étoile${i > 1 ? "s" : ""}`}>
                <Star size={26} className={i <= (hover || form.rating) ? "fill-current text-ochre" : "text-moroccan-200"} />
              </button>
            ))}
          </div>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Titre (facultatif)" maxLength={120} className="w-full px-3 py-2.5 rounded-xl border border-moroccan-200 text-sm outline-none focus:border-primary" />
          <textarea required minLength={10} maxLength={1500} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Racontez votre expérience (10 caractères minimum)" className="w-full px-3 py-2.5 rounded-xl border border-moroccan-200 text-sm outline-none focus:border-primary min-h-[100px]" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border border-moroccan-200 text-sm">Annuler</button>
            <button type="submit" disabled={busy} className="btn-primary px-5 py-2 text-sm">{busy && <Loader2 size={14} className="animate-spin" />} Publier</button>
          </div>
        </form>
      )}

      {!data ? (
        <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
      ) : data.reviews.length === 0 ? (
        <p className="text-moroccan-600 text-sm py-6">Aucun avis pour le moment — soyez le premier à partager votre expérience.</p>
      ) : (
        <div className="grid lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border border-moroccan-200 p-5 h-fit space-y-2">
            {dist.map(({ n, c }) => (
              <div key={n} className="flex items-center gap-2 text-xs">
                <span className="w-6 text-moroccan-700">{n}★</span>
                <div className="flex-1 h-2 rounded-full bg-moroccan-100 overflow-hidden"><div className="h-full bg-ochre rounded-full" style={{ width: `${(c / data.reviews.length) * 100}%`, background: "#C9A227" }} /></div>
                <span className="w-6 text-right text-moroccan-600">{c}</span>
              </div>
            ))}
          </div>
          <div className="lg:col-span-3 grid sm:grid-cols-2 gap-4">
            {list.map((r) => (
              <article key={r.id} className="bg-white rounded-2xl border border-moroccan-200 p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ background: "linear-gradient(135deg,#9B2419,#C9A227)" }}>{r.author.charAt(0)}</div>
                  <div className="min-w-0">
                    <div className="font-semibold text-moroccan-800 text-sm">{r.author}</div>
                    <div className="text-xs text-moroccan-500">{r.country} · {fmtDate(r.createdAt)}</div>
                  </div>
                  <span className="ml-auto flex">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={12} className={i <= r.rating ? "fill-current text-ochre" : "text-moroccan-200"} />)}</span>
                </div>
                {r.title && <p className="font-semibold text-sm text-moroccan-800">{r.title}</p>}
                <p className="text-sm text-moroccan-700 leading-relaxed">{r.comment}</p>
              </article>
            ))}
            {data.reviews.length > 4 && (
              <button onClick={() => setShowAll((s) => !s)} className="sm:col-span-2 py-2.5 rounded-xl border border-moroccan-200 text-sm text-moroccan-700 hover:border-primary/40">
                {showAll ? "Afficher moins" : `Voir les ${data.reviews.length} avis`}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
