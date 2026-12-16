"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, toast, fmtMAD } from "@/lib/client/api";
import { useSession, requestLogin } from "@/lib/client/session";
import { Sparkles, Clock, DollarSign, Users, MapPin, Calendar, Loader2, CheckCircle2 } from "lucide-react";

const steps = ["Durée & Budget", "Intérêts", "Groupe & Départ", "Générer"];
const durations = ["1 jour", "2-3 jours", "4-7 jours", "8-14 jours", "2+ semaines"];
const budgets = [
  { value: "economique", label: "Économique", desc: "< 500 MAD/jour", icon: "🌱" },
  { value: "moyen", label: "Moyen", desc: "500 - 1500 MAD/jour", icon: "🌿" },
  { value: "premium", label: "Premium", desc: "1500 - 4000 MAD/jour", icon: "💎" },
  { value: "luxe", label: "Luxe", desc: "> 4000 MAD/jour", icon: "👑" },
];
const interests = [
  { value: "culture", label: "Culture & Histoire", icon: "🏛️" },
  { value: "aventure", label: "Aventure", icon: "🧗" },
  { value: "plage", label: "Plage & Balnéaire", icon: "🏖️" },
  { value: "gastronomie", label: "Gastronomie", icon: "🍽️" },
  { value: "artisanat", label: "Artisanat", icon: "🏺" },
  { value: "nature", label: "Nature & Randonnée", icon: "🏔️" },
  { value: "spiritualite", label: "Spiritualité", icon: "🕌" },
  { value: "sport", label: "Sport & Surf", icon: "🏄" },
  { value: "photo", label: "Photographie", icon: "📸" },
  { value: "desert", label: "Désert & Sahara", icon: "🐪" },
  { value: "musique", label: "Musique & Festivals", icon: "🎵" },
  { value: "wellness", label: "Bien-être & Hammam", icon: "♨️" },
];
const groups = [
  { value: "solo", label: "Solo", icon: "🧍" },
  { value: "couple", label: "Couple", icon: "👫" },
  { value: "famille", label: "Famille", icon: "👨‍👩‍👧‍👦" },
  { value: "amis", label: "Groupe d'amis", icon: "👥" },
  { value: "entreprise", label: "Voyage d'affaires", icon: "💼" },
];
const cities = ["Casablanca", "Marrakech", "Fès", "Rabat", "Agadir", "Tanger", "Ouarzazate"];

const DAYS: Record<string, number> = { "1 jour": 1, "2-3 jours": 3, "4-7 jours": 6, "8-14 jours": 10, "2+ semaines": 14 };

type PlanItem = { time: string; label: string; type: string; href?: string; price?: number };
type Plan = {
  title: string; description: string; days: number; budget: string; interests: string[]; destinations: string[];
  highlights: string[]; image: string; engine: "tangouira" | "claude"; generatedInMs: number;
  program: { day: number; city: string; title: string; items: PlanItem[]; stay?: { id: string; name: string; price: number } }[];
  estimate: { perPerson: number; total: number; travelers: number; breakdown: Record<string, number> };
};

export default function CreerItinerairePage() {
  const [step, setStep] = useState(0);
  const [duration, setDuration] = useState("4-7 jours");
  const [budget, setBudget] = useState("moyen");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [group, setGroup] = useState("couple");
  const [departCity, setDepartCity] = useState("Marrakech");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [saving, setSaving] = useState(false);
  const [travelers, setTravelers] = useState(2);
  // Étapes choisies depuis la page Destinations (?destinations=Fès|Meknès)
  const [fixedStops, setFixedStops] = useState<string[]>([]);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("destinations");
    if (!raw) return;
    const stops = raw.split("|").map((x) => x.trim()).filter(Boolean).slice(0, 6);
    setFixedStops(stops);
    setDuration(stops.length <= 1 ? "2-3 jours" : stops.length <= 3 ? "4-7 jours" : "8-14 jours");
  }, []);
  const generated = plan !== null;
  const { user } = useSession();
  const router = useRouter();

  function toggleInterest(v: string) {
    setSelectedInterests((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v].slice(0, 5)
    );
  }

  async function handleGenerate() {
    setLoading(true);
    try {
      const p = await api<Plan>("/api/itineraries/generate", {
        body: { days: DAYS[duration] ?? 6, budget, interests: selectedInterests, group, startCity: departCity, travelers, destinations: fixedStops.length ? fixedStops : undefined },
      });
      setPlan(p);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!plan) return;
    if (!user) { requestLogin("login"); toast.info("Connectez-vous pour sauvegarder votre itinéraire"); return; }
    setSaving(true);
    try {
      const saved = await api<{ id: string }>("/api/itineraries", { body: plan });
      toast.success("Itinéraire sauvegardé dans votre profil (+20 points)");
      router.push(`/itineraires/${saved.id}`);
    } catch (e) { toast.error((e as Error).message); } finally { setSaving(false); }
  }

  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Header */}
      <div
        className="py-12 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles size={18} className="text-ochre" />
            <span className="text-ochre text-sm font-semibold uppercase tracking-widest">Planification intelligente</span>
          </div>
          <h1
            className="text-4xl lg:text-5xl font-black text-white mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Créer mon Itinéraire
          </h1>
          <p className="text-white/70 text-lg">
            Répondez à quelques questions et notre IA génère votre voyage parfait en quelques secondes.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {fixedStops.length > 0 && !generated && (
          <div className="mb-8 rounded-2xl p-4 flex flex-wrap items-center gap-2" style={{ background: "#FDF8EE", border: "1px solid #EBD9AE" }}>
            <span className="text-sm font-semibold text-moroccan-800 mr-1">Étapes choisies :</span>
            {fixedStops.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-sm text-moroccan-800 border border-moroccan-200">
                {s}
                <button type="button" onClick={() => setFixedStops((f) => f.filter((x) => x !== s))} aria-label={`Retirer ${s}`} className="text-moroccan-400 hover:text-primary">×</button>
              </span>
            ))}
            <span className="text-xs text-moroccan-600 w-full mt-1">Le planificateur organisera le voyage autour de ces destinations, dans l&apos;ordre le plus logique.</span>
          </div>
        )}
        {!generated ? (
          <>
            {/* Progress steps */}
            <div className="flex items-center justify-between mb-10">
              {steps.map((s, i) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 transition-all ${
                      i < step
                        ? "bg-teal text-white"
                        : i === step
                        ? "bg-primary text-white"
                        : "bg-moroccan-200 text-moroccan-600"
                    }`}
                  >
                    {i < step ? <CheckCircle2 size={16} /> : i + 1}
                  </div>
                  <span className={`text-sm font-medium hidden sm:block ${i === step ? "text-primary" : "text-moroccan-600"}`}>
                    {s}
                  </span>
                  {i < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 ${i < step ? "bg-teal" : "bg-moroccan-200"}`} />
                  )}
                </div>
              ))}
            </div>

            {/* Step content */}
            <div className="bg-white rounded-3xl p-8 shadow-moroccan mb-6">
              {step === 0 && (
                <div>
                  <h2 className="text-2xl font-bold text-moroccan-black mb-6" style={{ fontFamily: "var(--font-display)" }}>
                    <Clock size={22} className="inline mr-2 text-primary" />
                    Durée & Budget
                  </h2>

                  <div className="mb-8">
                    <label className="font-semibold text-moroccan-800 text-sm mb-3 block">Durée du séjour</label>
                    <div className="flex flex-wrap gap-2">
                      {durations.map((d) => (
                        <button
                          key={d}
                          onClick={() => setDuration(d)}
                          className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                            duration === d ? "bg-primary text-white border-primary" : "border-moroccan-200 text-moroccan-600 hover:border-primary/40 hover:text-primary"
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-moroccan-800 text-sm mb-3 block">Budget par personne</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {budgets.map((b) => (
                        <button
                          key={b.value}
                          onClick={() => setBudget(b.value)}
                          className={`p-4 rounded-2xl border-2 text-center transition-all ${
                            budget === b.value ? "border-primary bg-primary/5" : "border-moroccan-200 hover:border-primary/40"
                          }`}
                        >
                          <div className="text-2xl mb-1">{b.icon}</div>
                          <div className="font-semibold text-moroccan-800 text-sm">{b.label}</div>
                          <div className="text-moroccan-600 text-xs mt-0.5">{b.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h2 className="text-2xl font-bold text-moroccan-black mb-2" style={{ fontFamily: "var(--font-display)" }}>
                    <Sparkles size={22} className="inline mr-2 text-primary" />
                    Vos centres d&apos;intérêt
                  </h2>
                  <p className="text-moroccan-600 text-sm mb-6">Sélectionnez jusqu&apos;à 5 centres d&apos;intérêt pour personnaliser votre voyage.</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {interests.map((i) => (
                      <button
                        key={i.value}
                        onClick={() => toggleInterest(i.value)}
                        className={`flex items-center gap-2 p-3.5 rounded-xl border-2 text-left transition-all ${
                          selectedInterests.includes(i.value)
                            ? "border-primary bg-primary/5"
                            : "border-moroccan-200 hover:border-primary/30"
                        }`}
                      >
                        <span className="text-xl">{i.icon}</span>
                        <span className={`text-sm font-medium ${selectedInterests.includes(i.value) ? "text-primary" : "text-moroccan-700"}`}>
                          {i.label}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-moroccan-600/60 text-xs mt-4">
                    {selectedInterests.length}/5 sélectionnés
                  </p>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="text-2xl font-bold text-moroccan-black mb-6" style={{ fontFamily: "var(--font-display)" }}>
                    <Users size={22} className="inline mr-2 text-primary" />
                    Composition du groupe & Départ
                  </h2>

                  <div className="mb-8">
                    <label className="font-semibold text-moroccan-800 text-sm mb-3 block">Type de groupe</label>
                    <div className="flex flex-wrap gap-3">
                      {groups.map((g) => (
                        <button
                          key={g.value}
                          onClick={() => { setGroup(g.value); setTravelers(g.value === "solo" ? 1 : g.value === "couple" ? 2 : 4); }}
                          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 transition-all ${
                            group === g.value ? "border-primary bg-primary/5 text-primary" : "border-moroccan-200 text-moroccan-600 hover:border-primary/30"
                          }`}
                        >
                          <span>{g.icon}</span>
                          <span className="text-sm font-medium">{g.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-moroccan-800 text-sm mb-3 block">
                      <MapPin size={14} className="inline mr-1 text-primary" />
                      Ville d&apos;arrivée
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {cities.map((city) => (
                        <button
                          key={city}
                          onClick={() => setDepartCity(city)}
                          className={`px-4 py-2 rounded-xl text-sm border transition-all ${
                            departCity === city ? "bg-primary text-white border-primary" : "border-moroccan-200 text-moroccan-600 hover:border-primary/40"
                          }`}
                        >
                          {city}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="font-semibold text-moroccan-800 text-sm mb-3 block">
                      <Calendar size={14} className="inline mr-1 text-primary" />
                      Nombre de voyageurs
                    </label>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => setTravelers((t) => Math.max(1, t - 1))} className="w-10 h-10 rounded-xl border border-moroccan-200 text-lg">−</button>
                      <span className="w-10 text-center font-bold text-moroccan-800">{travelers}</span>
                      <button type="button" onClick={() => setTravelers((t) => Math.min(12, t + 1))} className="w-10 h-10 rounded-xl border border-moroccan-200 text-lg">+</button>
                      <span className="text-xs text-moroccan-600">Utilisé pour estimer le budget total</span>
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && !loading && (
                <div className="text-center py-4">
                  <div className="text-5xl mb-4">✨</div>
                  <h2 className="text-2xl font-bold text-moroccan-black mb-4" style={{ fontFamily: "var(--font-display)" }}>
                    Prêt à générer votre itinéraire !
                  </h2>
                  <div className="grid grid-cols-2 gap-3 text-left mb-6 max-w-sm mx-auto">
                    {[
                      { label: "Durée", value: duration },
                      { label: "Budget", value: budget },
                      { label: "Groupe", value: `${group} · ${travelers} pers.` },
                      { label: "Départ", value: departCity },
                      { label: "Intérêts", value: selectedInterests.slice(0, 2).join(", ") || "Non sélectionnés" },
                    ].map(({ label, value }) => (
                      <div key={label} className="bg-moroccan-100 rounded-xl p-3">
                        <div className="text-moroccan-600 text-xs uppercase tracking-wide">{label}</div>
                        <div className="text-moroccan-800 font-semibold text-sm capitalize">{value}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-moroccan-600 text-sm">
                    Notre IA va créer un itinéraire unique basé sur vos préférences,
                    en prenant en compte la météo, l&apos;affluence et les meilleurs spots locaux.
                  </p>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
              {step > 0 ? (
                <button
                  onClick={() => setStep(step - 1)}
                  className="px-6 py-3 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 hover:text-primary font-medium text-sm transition-all"
                >
                  ← Retour
                </button>
              ) : <div />}

              {step < steps.length - 1 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  className="btn-primary px-8 py-3"
                >
                  Suivant →
                </button>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="btn-primary px-8 py-3"
                >
                  {loading ? (
                    <><Loader2 size={16} className="animate-spin" /> Génération en cours...</>
                  ) : (
                    <><Sparkles size={16} /> Générer mon itinéraire IA</>
                  )}
                </button>
              )}
            </div>
          </>
        ) : (
          /* Generated itinerary */
          plan && <div className="print:p-0">
            <div
              className="rounded-2xl p-5 mb-6 flex items-center gap-3 text-white print:hidden"
              style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
            >
              <CheckCircle2 size={24} />
              <div>
                <div className="font-bold">Votre itinéraire est prêt ! ✨</div>
                <div className="text-white/80 text-sm">
                  {plan.engine === "claude" ? "Rédigé par Claude (Anthropic)" : "Composé par le moteur TANGOUIRA"} à partir de {plan.program.length} jours de prestations réelles · {(plan.generatedInMs / 1000).toFixed(1)} s
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl overflow-hidden shadow-moroccan">
              <div className="relative h-56" style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}>
                {plan.image && <img src={plan.image} alt={plan.destinations[0]} className="w-full h-full object-cover opacity-60" />}
                <div className="absolute bottom-4 left-5 right-5">
                  <h2 className="text-2xl font-black text-white" style={{ fontFamily: "var(--font-display)" }}>{plan.title}</h2>
                  <div className="flex flex-wrap gap-3 text-white/80 text-sm mt-1">
                    <span><Clock size={12} className="inline mr-1" />{plan.days} jours</span>
                    <span><DollarSign size={12} className="inline mr-1" />{plan.budget}</span>
                    <span><MapPin size={12} className="inline mr-1" />{plan.destinations.join(" → ")}</span>
                    <span><Users size={12} className="inline mr-1" />{plan.estimate.travelers} voyageur(s)</span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <p className="text-moroccan-700 text-sm leading-relaxed mb-6">{plan.description}</p>

                <div className="grid sm:grid-cols-4 gap-3 mb-8">
                  {[
                    ["Hébergement", plan.estimate.breakdown.hebergement],
                    ["Activités", plan.estimate.breakdown.activites],
                    ["Repas", plan.estimate.breakdown.repas],
                    ["Transport", plan.estimate.breakdown.transport],
                  ].map(([l, v]) => (
                    <div key={l as string} className="rounded-xl bg-moroccan-100 px-3 py-2.5">
                      <div className="text-[11px] uppercase tracking-wide text-moroccan-600">{l}</div>
                      <div className="font-bold text-moroccan-800 text-sm">{fmtMAD(v as number)}</div>
                    </div>
                  ))}
                  <div className="sm:col-span-4 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2" style={{ background: "#FDF8EE", border: "1px solid #EBD9AE" }}>
                    <span className="text-sm text-moroccan-700">Budget estimé : <b>{fmtMAD(plan.estimate.perPerson)}</b> / personne</span>
                    <span className="text-sm font-black text-moroccan-800">Total {fmtMAD(plan.estimate.total)}</span>
                  </div>
                </div>

                {plan.program.map((day) => (
                  <div key={day.day} className="mb-8 break-inside-avoid">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold" style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}>
                        J{day.day}
                      </div>
                      <div>
                        <div className="font-bold text-moroccan-800">{day.title}</div>
                        <div className="text-moroccan-600 text-xs">{day.city} · {day.items.length} étapes{day.stay && <> · Nuit : {day.stay.name}</>}</div>
                      </div>
                    </div>
                    <div className="relative pl-8">
                      <div className="timeline-line" />
                      <div className="space-y-3">
                        {day.items.map((activity, i) => (
                          <div key={i} className="relative flex gap-3">
                            <div className="absolute -left-8 top-1.5 w-3 h-3 rounded-full border-2 border-white"
                              style={{ background: activity.type === "culture" ? "#1C0505" : activity.type === "food" ? "#D4A644" : activity.type === "360" ? "#1A6B5A" : activity.type === "activity" ? "#9B2419" : "#6B5E4F" }} />
                            <span className="text-moroccan-600 text-xs w-12 flex-shrink-0 pt-2.5">{activity.time}</span>
                            <div className={`flex-1 p-2.5 rounded-xl text-sm flex items-center justify-between gap-3 ${activity.type === "360" ? "bg-teal/10 text-teal border border-teal/20" : "bg-moroccan-100 text-moroccan-800"}`}>
                              <span>{activity.type === "360" && "🥽 "}{activity.label}</span>
                              {activity.href && (
                                <Link href={activity.href} className="text-xs font-bold whitespace-nowrap text-primary hover:underline print:hidden">
                                  {activity.type === "360" ? "Voir" : activity.price ? `Réserver · ${activity.price} MAD` : "Voir"}
                                </Link>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex flex-col sm:flex-row gap-3 print:hidden">
                  <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center">
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                    Sauvegarder l&apos;itinéraire
                  </button>
                  <button onClick={() => { setPlan(null); setStep(0); }} className="flex-1 px-4 py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 text-sm font-medium transition-all">
                    Modifier mes critères
                  </button>
                  <button onClick={handleGenerate} disabled={loading} className="flex-1 px-4 py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 text-sm font-medium transition-all">
                    {loading ? "Génération…" : "🔄 Régénérer"}
                  </button>
                  <button onClick={() => window.print()} className="flex-1 px-4 py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 text-sm font-medium transition-all">
                    📥 Imprimer / PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
