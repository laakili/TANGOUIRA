import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-cream pt-16">
      <div className="py-12 text-center" style={{ background: "linear-gradient(180deg, #1C0505 0%, #2A0808 100%)" }}>
        <h1 className="text-4xl font-black" style={{ fontFamily: "var(--font-display)", color: "#F5E6C8" }}>{title}</h1>
        <p className="text-sm mt-2" style={{ color: "rgba(245,230,200,.55)" }}>Dernière mise à jour : {updated}</p>
      </div>
      <article className="max-w-3xl mx-auto px-4 py-12 space-y-8 text-moroccan-700 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-moroccan-black [&_h2]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mb-1 [&_mark]:bg-[#FDF3D6] [&_mark]:px-1 [&_mark]:rounded">
        {children}
      </article>
    </div>
  );
}

/** Information à compléter par l'éditeur du site avant la mise en ligne. */
export const Todo = ({ children }: { children: ReactNode }) => <mark>{children}</mark>;
