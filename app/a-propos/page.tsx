import Link from "next/link";
import { MapPin, Mail, Phone, Globe, Heart, Sparkles } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "À propos de TANGOUIRA",
  description: "TANGOUIRA est une plateforme digitale marocaine tout-en-un dédiée au tourisme immersif. Découvrez notre histoire, notre équipe et notre mission.",
};

const team = [
  {
    name: "Malika Tamdy",
    role: "Porteuse de projet & CEO",
    bio: "Entrepreneureure marocaine passionnée par le tourisme numérique et la valorisation du patrimoine culturel marocain.",
    initials: "MT",
  },
  {
    name: "Safae Laakili",
    role: "Représentante & Directrice Commerciale",
    bio: "Experte en développement commercial et marketing digital, engagée pour faire rayonner le Maroc à l'international.",
    initials: "SL",
  },
];

const values = [
  { icon: "🇲🇦", title: "Authenticité marocaine", desc: "Chaque contenu est créé avec des partenaires locaux pour garantir une représentation authentique et respectueuse de la culture marocaine." },
  { icon: "🌱", title: "Tourisme responsable", desc: "Nous promouvons un tourisme durable qui bénéficie directement aux communautés locales et préserve le patrimoine naturel et culturel." },
  { icon: "🤝", title: "Commerce équitable", desc: "Notre marketplace connecte directement les acheteurs aux artisans, garantissant une rémunération équitable et la valorisation du savoir-faire." },
  { icon: "🔬", title: "Innovation technologique", desc: "Visites 360°, IA, VR — nous utilisons les technologies les plus avancées pour créer des expériences touristiques inédites." },
];

export default function AProposPage() {
  return (
    <div className="min-h-screen bg-cream pt-16">
      {/* Hero */}
      <div
        className="relative py-20 zellige-bg-dark"
        style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-6xl mb-4">🇲🇦</div>
          <h1
            className="text-5xl lg:text-6xl font-black text-white mb-4"
            style={{ fontFamily: "var(--font-display)", textShadow: "0 4px 20px rgba(0,0,0,0.2)" }}
          >
            À propos de TANGOUIRA
          </h1>
          <p className="text-white/85 text-xl max-w-2xl mx-auto">
            Une plateforme née au cœur de Meknès, avec l&apos;ambition de révolutionner
            le tourisme marocain par le digital et l&apos;immersion.
          </p>
        </div>
      </div>

      {/* Mission */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="section-separator w-8" />
              <span className="text-primary text-sm font-semibold uppercase tracking-widest">Notre Mission</span>
              <div className="section-separator w-8" />
            </div>
            <h2
              className="text-4xl font-bold text-moroccan-black mb-4"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Faire rayonner le Maroc{" "}
              <span className="text-gradient">autrement</span>
            </h2>
            <p className="text-moroccan-600 text-lg leading-relaxed">
              TANGOUIRA est née d&apos;une conviction simple : le Maroc possède un patrimoine exceptionnel
              qui mérite d&apos;être présenté au monde entier avec les outils numériques les plus avancés.
              Nous fusionnons l&apos;authenticité culturelle marocaine avec les technologies immersives —
              360°, IA, VR — pour créer des expériences touristiques uniques, accessibles depuis n&apos;importe où.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-10">
            {[
              { value: "2026", label: "Année de lancement" },
              { value: "Meknès", label: "Siège social" },
              { value: "4", label: "Langues supportées" },
              { value: "2030", label: "CDM & expansion" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center p-4 bg-moroccan-100 rounded-2xl">
                <div className="text-2xl font-black text-primary">{value}</div>
                <div className="text-moroccan-600 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 zellige-bg" style={{ background: "linear-gradient(135deg, #F5EDE0, #E8D5B7)" }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <h2
                className="text-3xl font-bold text-moroccan-black mb-4"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Notre Histoire
              </h2>
              <div className="space-y-4 text-moroccan-600 leading-relaxed">
                <p>
                  TANGOUIRA est née à Meknès, l&apos;une des quatre villes impériales du Maroc, au cœur d&apos;un pays
                  qui ne cesse d&apos;inspirer les voyageurs du monde entier. Le projet a germé d&apos;une observation
                  simple : malgré la richesse extraordinaire du patrimoine marocain, les outils digitaux
                  pour le valoriser restaient insuffisants.
                </p>
                <p>
                  En 2026, Malika Tamdy, portée par sa passion pour le tourisme numérique, a fondé TANGOUIRA
                  avec la mission de créer la première plateforme digitale marocaine tout-en-un :
                  visites virtuelles 360°, intelligence artificielle, marketplace artisanale et module
                  Fan Experience pour la Coupe du Monde 2030.
                </p>
                <p>
                  Candidate au programme <strong>Go Siyaha</strong>, TANGOUIRA aspire à devenir
                  la référence du tourisme digital marocain et à faire rayonner le Royaume
                  à l&apos;international.
                </p>
              </div>
            </div>
            <div
              className="rounded-2xl p-8 text-white"
              style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
            >
              <div className="text-4xl mb-4">✨</div>
              <h3 className="text-xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>
                TANGOUIRA, c&apos;est aussi...
              </h3>
              <ul className="space-y-2 text-white/85 text-sm">
                <li>🏛️ Les trésors de la Médina de Fès en 360°</li>
                <li>🐪 Les dunes du Sahara depuis votre salon</li>
                <li>🏺 L&apos;artisanat marocain livré partout dans le monde</li>
                <li>🤖 Un assistant IA qui parle votre langue</li>
                <li>⚽ La Coupe du Monde 2030 à portée de clic</li>
                <li>🎵 Les ambiances de la médina dans vos oreilles</li>
              </ul>
              <div className="mt-5 pt-5 border-t border-white/30">
                <div className="text-white/70 text-xs">
                  &ldquo;Le Maroc est infini. TANGOUIRA vous en donne la clé.&rdquo;
                </div>
                <div className="text-white/50 text-xs mt-1">— Malika Tamdy, Fondatrice</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2
              className="text-3xl font-bold text-moroccan-black mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              <Heart size={24} className="inline mr-2 text-primary" />
              Nos Valeurs
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {values.map(({ icon, title, desc }) => (
              <div key={title} className="p-5 bg-moroccan-100 rounded-2xl">
                <div className="text-3xl mb-3">{icon}</div>
                <h3 className="font-bold text-moroccan-800 mb-2">{title}</h3>
                <p className="text-moroccan-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 zellige-bg bg-moroccan-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2
              className="text-3xl font-bold text-moroccan-black mb-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              L&apos;Équipe Fondatrice
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {team.map((member) => (
              <div key={member.name} className="bg-white rounded-2xl p-6 border border-moroccan-200">
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-black"
                    style={{ background: "linear-gradient(135deg, #C9A227, #A07A18)" }}
                  >
                    {member.initials}
                  </div>
                  <div>
                    <h3 className="font-bold text-moroccan-800 text-lg">{member.name}</h3>
                    <p className="text-primary text-sm font-medium">{member.role}</p>
                  </div>
                </div>
                <p className="text-moroccan-600 text-sm leading-relaxed">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section
        className="py-14 zellige-bg-dark"
        style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2
            className="text-3xl font-bold text-white mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Contactez-nous
          </h2>
          <p className="text-white/70 mb-8">
            Une question, un partenariat, une suggestion ? Nous sommes à votre écoute.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            {[
              { icon: <Mail size={18} />, label: "safaelaakiki99@gmail.com", href: "mailto:safaelaakiki99@gmail.com" },
              { icon: <Phone size={18} />, label: "+212 693 571 892", href: "tel:+212693571892" },
              { icon: <MapPin size={18} />, label: "Meknès, Maroc 🇲🇦", href: "/explorer/destinations/meknes" },
            ].map(({ icon, label, href }) => (
              <a
                key={label}
                href={href}
                className="flex items-center gap-2.5 text-white/80 hover:text-white transition-colors text-sm"
              >
                <span className="text-ochre">{icon}</span>
                {label}
              </a>
            ))}
          </div>
          <div className="mt-8">
            <Link
              href="/contact"
              className="btn-primary px-8 py-3.5 text-base"
            >
              <Sparkles size={18} />
              Envoyer un message
            </Link>
          </div>
          <div className="mt-6 text-white/40 text-xs">
            Candidature Go Siyaha · TANGOUIRA · Version 1.0 · Avril 2026
          </div>
        </div>
      </section>
    </div>
  );
}
