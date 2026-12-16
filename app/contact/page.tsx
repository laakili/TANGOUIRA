import type { Metadata } from "next";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import ContactForm from "@/components/ui/ContactForm";
import { getSettings } from "@/lib/server/repo";

export const metadata: Metadata = { title: "Contact", description: "Une question, un partenariat ou une demande presse ? Écrivez à l'équipe TANGOUIRA." };

export default function ContactPage() {
  const s = getSettings();
  return (
    <div className="min-h-screen bg-cream pt-16">
      <div className="py-14 zellige-bg-dark text-center" style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}>
        <h1 className="text-4xl lg:text-5xl font-black mb-3" style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}>Contactez-nous</h1>
        <p className="text-lg" style={{ color: "rgba(245,230,200,.6)" }}>Une question, un partenariat, une suggestion ? Nous sommes à votre écoute.</p>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-moroccan-200"><ContactForm /></div>
        <aside className="space-y-4">
          {[
            { icon: Mail, l: "Email", v: s.contactEmail, href: `mailto:${s.contactEmail}` },
            { icon: Phone, l: "Téléphone", v: s.phone, href: `tel:${s.phone.replace(/\s/g, "")}` },
            { icon: MapPin, l: "Adresse", v: s.address },
            { icon: Clock, l: "Horaires", v: "Lun – Sam · 9h – 19h (GMT+1)" },
          ].map(({ icon: Icon, l, v, href }) => (
            <div key={l} className="bg-white rounded-2xl p-5 border border-moroccan-200 flex items-start gap-3">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "#FDF8EE", color: "#A07A18" }}><Icon size={18} /></span>
              <div><div className="text-xs uppercase tracking-wide text-moroccan-500 font-semibold">{l}</div>
                {href ? <a href={href} className="text-moroccan-800 font-medium hover:text-primary">{v}</a> : <div className="text-moroccan-800 font-medium">{v}</div>}</div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  );
}
