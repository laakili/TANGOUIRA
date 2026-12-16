import type { Metadata } from "next";
import { PHOTO_CREDITS, photo } from "@/lib/photos";
import { PANORAMAS, panoramaThumb } from "@/lib/panoramas";
import { LegalPage } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Crédits photos", description: "Auteurs et licences des photographies utilisées sur TANGOUIRA." };

export default function CreditsPage() {
  return (
    <LegalPage title="Crédits photos" updated="16 décembre 2026">
      <p>
        Les photographies du Maroc présentées sur TANGOUIRA proviennent de Wikimedia Commons. Elles sont publiées par leurs auteurs
        sous licence libre (Creative Commons ou domaine public). Merci à ces photographes. Les portraits des témoignages et certaines vues
        d&apos;hôtels proviennent d&apos;Unsplash, dont la licence n&apos;impose pas d&apos;attribution.
      </p>
      <ul className="!list-none !pl-0 grid sm:grid-cols-2 gap-3">
        {PHOTO_CREDITS.map((c) => (
          <li key={c.key} className="flex gap-3 items-center bg-white rounded-xl p-2 border border-moroccan-200 !mb-0">
            <img src={photo(c.key, 640)} alt={c.title} loading="lazy" className="w-20 h-14 rounded-lg object-cover flex-shrink-0" />
            <span className="text-xs leading-snug min-w-0">
              <span className="block font-semibold text-moroccan-800 truncate">{c.title}</span>
              <span className="block text-moroccan-600 truncate">© {c.artist}</span>
              <span className="block">
                {c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{c.license}</a> : c.license}
                {c.source && <> · <a href={c.source} target="_blank" rel="noopener noreferrer" className="underline">source</a></>}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <h2>Panoramas des visites virtuelles</h2>
      <ul className="!list-none !pl-0 grid sm:grid-cols-2 gap-3">
        {Object.values(PANORAMAS).map((c) => (
          <li key={c.key} className="flex gap-3 items-center bg-white rounded-xl p-2 border border-moroccan-200 !mb-0">
            <img src={panoramaThumb(c.key)} alt={c.title} loading="lazy" className="w-20 h-14 rounded-lg object-cover flex-shrink-0" />
            <span className="text-xs leading-snug min-w-0">
              <span className="block font-semibold text-moroccan-800 truncate">{c.title}</span>
              <span className="block text-moroccan-600 truncate">© {c.artist}</span>
              <span className="block">
                {c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{c.license}</a> : c.license}
                {" · "}<a href={c.source} target="_blank" rel="noopener noreferrer" className="underline">source</a>
              </span>
            </span>
          </li>
        ))}
      </ul>
    </LegalPage>
  );
}
