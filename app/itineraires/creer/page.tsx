"use client";
import { useState } from "react";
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

const sampleItinerary = {
  title: "5 Jours au Maroc Imperial — Culture & Gastronomie",
  days: [
    {
      day: 1,
      city: "Fès",
      activities: [
        { time: "9h00", label: "Arrivée à Fès, installation au Riad Al Bartal", type: "hotel" },
        { time: "11h00", label: "Visite de la Médina de Fès el-Bali (UNESCO)", type: "culture" },
        { time: "13h00", label: "Déjeuner chez Café Clock — Pastilla au pigeon", type: "food" },
        { time: "15h00", label: "Tanneries Chouara — Vue panoramique", type: "culture" },
        { time: "17h00", label: "Visite virtuelle 360° disponible sur TANGOUIRA", type: "360" },
        { time: "20h00", label: "Dîner gastronomique en riad", type: "food" },
      ],
    },
    {
      day: 2,
      city: "Fès → Meknès → Volubilis",
      activities: [
        { time: "8h00", label: "Médersa Bou Inania — Bijou architectural", type: "culture" },
        { time: "11h00", label: "Route vers Meknès (1h) — Bab Mansour", type: "transport" },
        { time: "14h00", label: "Ruines romaines de Volubilis (UNESCO)", type: "culture" },
        { time: "18h00", label: "Retour à Fès", type: "transport" },
        { time: "20h00", label: "Soirée au souk nocturne Bou Jeloud", type: "culture" },
      ],
    },
  ],
};

export default function CreerItinerairePage() {
  const [step, setStep] = useState(0);
  const [duration, setDuration] = useState("4-7 jours");
  const [budget, setBudget] = useState("moyen");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [group, setGroup] = useState("couple");
  const [departCity, setDepartCity] = useState("Marrakech");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  function toggleInterest(v: string) {
    setSelectedInterests((prev) =>
      prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v].slice(0, 5)
    );
  }

  function handleGenerate() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setGenerated(true);
    }, 2500);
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
            <span className="text-ochre text-sm font-semibold uppercase tracking-widest">Propulsé par Claude AI</span>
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
                          onClick={() => setGroup(g.value)}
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

                  {/* Optional dates */}
                  <div className="mt-6">
                    <label className="font-semibold text-moroccan-800 text-sm mb-3 block">
                      <Calendar size={14} className="inline mr-1 text-primary" />
                      Dates (optionnel)
                    </label>
                    <div className="flex gap-3">
                      <input type="date" className="flex-1 px-4 py-2.5 rounded-xl border border-moroccan-200 text-sm text-moroccan-800 outline-none focus:border-primary bg-white" />
                      <input type="date" className="flex-1 px-4 py-2.5 rounded-xl border border-moroccan-200 text-sm text-moroccan-800 outline-none focus:border-primary bg-white" />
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
                      { label: "Groupe", value: group },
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
          <div>
            <div
              className="rounded-2xl p-5 mb-6 flex items-center gap-3 text-white"
              style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
            >
              <CheckCircle2 size={24} />
              <div>
                <div className="font-bold">Votre itinéraire est prêt ! ✨</div>
                <div className="text-white/80 text-sm">Généré par Claude AI (Anthropic) en 2.3 secondes</div>
              </div>
            </div>

            <div className="bg-white rounded-3xl overflow-hidden shadow-moroccan">
              <div
                className="relative h-48"
                style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
              >
                <img
                  src="https://images.unsplash.com/photo-1548013146-72479768bada?w=800&q=80"
                  alt="Itinéraire"
                  className="w-full h-full object-cover opacity-60"
                />
                <div className="absolute bottom-4 left-5 right-5">
                  <h2 className="text-2xl font-black text-white" style={{ fontFamily: "var(--font-display)" }}>
                    {sampleItinerary.title}
                  </h2>
                  <div className="flex gap-3 text-white/70 text-sm mt-1">
                    <span><Clock size={12} className="inline mr-1" />{duration}</span>
                    <span><DollarSign size={12} className="inline mr-1" />{budget}</span>
                    <span><MapPin size={12} className="inline mr-1" />Départ {departCity}</span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                {sampleItinerary.days.map((day) => (
                  <div key={day.day} className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold"
                        style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
                      >
                        J{day.day}
                      </div>
                      <div>
                        <div className="font-bold text-moroccan-800">{day.city}</div>
                        <div className="text-moroccan-600 text-xs">{day.activities.length} activités planifiées</div>
                      </div>
                    </div>

                    <div className="relative pl-8">
                      <div className="timeline-line" />
                      <div className="space-y-3">
                        {day.activities.map((activity, i) => (
                          <div key={i} className="relative flex gap-3">
                            <div
                              className="absolute -left-8 top-1.5 w-3 h-3 rounded-full border-2 border-white"
                              style={{ background: activity.type === "culture" ? "#1C0505" : activity.type === "food" ? "#D4A644" : activity.type === "360" ? "#1A6B5A" : "#6B5E4F" }}
                            />
                            <span className="text-moroccan-600 text-xs w-12 flex-shrink-0 pt-0.5">{activity.time}</span>
                            <div className={`flex-1 p-2.5 rounded-xl text-sm ${
                              activity.type === "360"
                                ? "bg-teal/10 text-teal border border-teal/20"
                                : "bg-moroccan-100 text-moroccan-800"
                            }`}>
                              {activity.type === "360" && "🥽 "}
                              {activity.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex gap-3">
                  <button className="btn-primary flex-1 justify-center">
                    <CheckCircle2 size={16} />
                    Sauvegarder l&apos;itinéraire
                  </button>
                  <button className="flex-1 px-4 py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 text-sm font-medium transition-all">
                    Modifier
                  </button>
                  <button className="flex-1 px-4 py-2.5 rounded-xl border border-moroccan-200 text-moroccan-600 hover:border-primary/30 text-sm font-medium transition-all">
                    📥 Export PDF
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
