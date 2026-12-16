import Link from "next/link";
import { BarChart3, Users, TrendingUp, Settings, Star, ArrowUpRight, MessageSquare } from "lucide-react";
import type { Metadata } from "next";
import { buildStats } from "@/lib/server/stats";
import { getPartners } from "@/lib/server/repo";

export const metadata: Metadata = {
  title: "Espace Partenaires B2B — TANGOUIRA",
  description: "Rejoignez le réseau de partenaires TANGOUIRA. Hôtels, riads, guides, artisans — boostez votre visibilité et vos réservations.",
};


const partnerTypes = [
  {
    icon: "🏨",
    name: "Hébergements",
    desc: "Hôtels, riads, maisons d'hôtes, auberges",
    benefits: ["Profil enrichi avec photos HD", "Calendrier disponibilités", "Réservations directes", "Avis vérifiés", "Analytics détaillées"],
  },
  {
    icon: "🎭",
    name: "Activités & Guides",
    desc: "Guides certifiés, excursions, expériences",
    benefits: ["Visibilité dans les itinéraires IA", "Booking en ligne", "QR code sur site", "Notation clients", "Dashboard temps réel"],
  },
  {
    icon: "🍽️",
    name: "Restaurants",
    desc: "Tables d'hôtes, restaurants gastronomiques",
    benefits: ["Carte et menu intégrés", "Réservation en ligne", "Photos et vidéos", "Lien maps", "Notifications clients"],
  },
  {
    icon: "🏺",
    name: "Artisans & Coopératives",
    desc: "Artisans, coopératives, ateliers",
    benefits: ["Boutique marketplace", "Profil storytelling", "Vidéos fabrication", "Paiement sécurisé", "Livraison internationale"],
  },
];

export default function PartenairesPage() {
  const st = buildStats("30j");
  const fr = (n: number) => n.toLocaleString("fr-FR");
  const sign = (n: number | null) => (n === null ? "—" : `${n > 0 ? "+" : ""}${n}%`);
  const stats = [
    { label: "Visiteurs uniques / mois", value: fr(Math.round(st.kpis.visits.value * 0.7)), icon: Users, trend: sign(st.kpis.visits.change) },
    { label: "Visites 360° / mois", value: fr(st.kpis.tours360.value), icon: BarChart3, trend: sign(st.kpis.tours360.change) },
    { label: "Réservations / mois", value: fr(st.kpis.reservations.value), icon: TrendingUp, trend: sign(st.kpis.reservations.change) },
    { label: "Partenaires actifs", value: String(getPartners().length), icon: Star, trend: "Réseau 2026" },
  ];

  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="py-16 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
            <span className="text-xs font-bold uppercase tracking-[.28em]" style={{ color: "#C9A227" }}>Espace B2B</span>
            <div className="h-px w-8" style={{ background: "#C9A227" }} />
          </div>
          <h1
            className="text-5xl font-black mb-4"
            style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}
          >
            Devenez Partenaire
          </h1>
          <p className="text-xl max-w-2xl mx-auto mb-8" style={{ color: "rgba(245,230,200,.6)" }}>
            Rejoignez le réseau de partenaires TANGOUIRA et accédez à des milliers de voyageurs
            qualifiés. Boostez votre visibilité et vos réservations.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/contact?type=partenariat"
              className="btn-primary text-base px-8 py-3.5"
            >
              Rejoindre le réseau
            </Link>
            <Link
              href="/profil"
              className="btn-secondary text-base px-8 py-3.5"
            >
              Accéder à mon espace
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white border-b border-moroccan-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map(({ label, value, icon: Icon, trend }) => (
              <div key={label} className="text-center">
                <Icon size={22} className="mx-auto mb-2 text-primary" />
                <div className="text-2xl font-black text-moroccan-black">{value}</div>
                <div className="text-moroccan-600 text-sm">{label}</div>
                <div className="text-teal text-xs font-semibold mt-0.5">{trend}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Partner types */}
        <div className="mb-14">
          <div className="text-center mb-10">
            <h2
              className="text-3xl font-bold text-moroccan-black mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Qui peut rejoindre TANGOUIRA ?
            </h2>
            <p className="text-moroccan-600">4 types de partenaires, des avantages sur mesure</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {partnerTypes.map((type) => (
              <div
                key={type.name}
                className="card-hover bg-white rounded-2xl p-6 border border-moroccan-200 hover:border-primary/30"
              >
                <div className="text-4xl mb-3">{type.icon}</div>
                <h3 className="font-bold text-moroccan-800 text-lg mb-1">{type.name}</h3>
                <p className="text-moroccan-600 text-xs mb-4">{type.desc}</p>
                <ul className="space-y-1.5">
                  {type.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-moroccan-600 text-xs">
                      <span className="text-teal mt-0.5">✓</span>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Dashboard preview */}
        <div className="mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <h2
                className="text-3xl font-bold text-moroccan-black mb-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Dashboard Partenaire Puissant
              </h2>
              <p className="text-moroccan-600 text-lg mb-6">
                Gérez votre profil, suivez vos performances, analysez vos revenus — tout depuis
                un tableau de bord intuitif et en temps réel.
              </p>
              <ul className="space-y-3">
                {[
                  { icon: <BarChart3 size={16} />, text: "Analytics : vues, clics, conversions, CA" },
                  { icon: <Settings size={16} />, text: "Gestion des disponibilités et tarifs en temps réel" },
                  { icon: <MessageSquare size={16} />, text: "Messagerie directe avec l'équipe TANGOUIRA" },
                  { icon: <TrendingUp size={16} />, text: "Rapports mensuels téléchargeables" },
                  { icon: <Star size={16} />, text: "Gestion des avis et réponses clients" },
                ].map(({ icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-moroccan-600">
                    <span className="text-primary">{icon}</span>
                    <span className="text-sm">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dashboard mockup */}
            <div className="bg-white rounded-2xl border border-moroccan-200 p-5 shadow-moroccan">
              <div className="flex items-center justify-between mb-5">
                <span className="font-bold text-moroccan-800">Mon Dashboard</span>
                <span className="text-xs text-moroccan-600">Riad El Fassi — Fès</span>
              </div>

              {/* Stat cards */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: "Vues ce mois", value: "1 247", color: "text-primary" },
                  { label: "Réservations", value: "23", color: "text-teal" },
                  { label: "CA (MAD)", value: "27 600", color: "text-ochre" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="p-3 bg-moroccan-100 rounded-xl">
                    <div className={`font-black text-lg ${color}`}>{value}</div>
                    <div className="text-moroccan-600 text-xs">{label}</div>
                  </div>
                ))}
              </div>

              {/* Mini chart */}
              <div className="h-24 flex items-end gap-1.5 mb-3">
                {[40, 65, 48, 80, 55, 90, 75, 95, 60, 85, 70, 100].map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-sm transition-all"
                    style={{
                      height: `${h}%`,
                      background: `linear-gradient(to top, #C9A227, #A07A18)`,
                      opacity: i === 11 ? 1 : 0.6,
                    }}
                  />
                ))}
              </div>
              <div className="text-center text-xs text-moroccan-600">Réservations sur 12 mois</div>

              {/* Recent bookings */}
              <div className="mt-4 pt-4 border-t border-moroccan-200">
                <div className="text-xs font-semibold text-moroccan-800 mb-2">Dernières réservations</div>
                {["Sophie M. — 3 nuits (3 600 MAD)", "Carlos R. — 2 nuits (2 400 MAD)"].map((booking) => (
                  <div key={booking} className="flex items-center justify-between py-1.5 text-xs text-moroccan-600">
                    <span>{booking}</span>
                    <ArrowUpRight size={12} className="text-teal" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div>
          <div className="text-center mb-8">
            <h2
              className="text-3xl font-bold text-moroccan-black mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Tarification Transparente
            </h2>
            <p className="text-moroccan-600">Commencez gratuitement, évoluez selon vos besoins</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Starter",
                price: "Gratuit",
                desc: "Pour débuter",
                features: ["Profil basique", "3 photos", "1 service", "Analytics de base"],
                cta: "Commencer gratuitement",
                highlight: false,
              },
              {
                name: "Pro",
                price: "299 MAD/mois",
                desc: "Pour les actifs",
                features: ["Profil enrichi", "Photos illimitées", "10 services", "Analytics avancées", "Messagerie client", "Badge TANGOUIRA"],
                cta: "Essai 30 jours gratuit",
                highlight: true,
              },
              {
                name: "Premium",
                price: "799 MAD/mois",
                desc: "Pour les leaders",
                features: ["Tout Pro +", "Mise en avant homepage", "IA recommandations", "Rapport mensuel", "Support dédié", "Intégration OTA"],
                cta: "Contacter l'équipe",
                highlight: false,
              },
            ].map(({ name, price, desc, features, cta, highlight }) => (
              <div
                key={name}
                className={`rounded-2xl p-6 border-2 ${highlight ? "border-primary bg-primary/5 scale-105" : "border-moroccan-200 bg-white"}`}
              >
                {highlight && (
                  <div className="text-center mb-3">
                    <span className="px-3 py-1 bg-primary text-white text-xs font-black rounded-full">
                      ⭐ Plus populaire
                    </span>
                  </div>
                )}
                <h3 className="font-bold text-moroccan-800 text-xl mb-1">{name}</h3>
                <div className="text-moroccan-600 text-sm mb-3">{desc}</div>
                <div className={`text-2xl font-black mb-5 ${highlight ? "text-primary" : "text-moroccan-black"}`}>
                  {price}
                </div>
                <ul className="space-y-2 mb-6">
                  {features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-moroccan-600 text-sm">
                      <span className="text-teal">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/contact?type=partenariat&offre=${encodeURIComponent(name)}`}
                  className={`block text-center w-full py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    highlight ? "bg-primary text-white hover:bg-primary-dark" : "border border-moroccan-300 text-moroccan-700 hover:border-primary/40 hover:text-primary"
                  }`}
                >
                  {cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
