import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/legal/LegalPage";
import { getSettings } from "@/lib/server/repo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Mentions légales" };

export default function Page() {
  const s = getSettings();
  return (
    <LegalPage title="Mentions légales" updated="15 décembre 2026">
      <section>
        <h2>Éditeur du site</h2>
        <p>Le site {SITE_URL.replace(/^https?:\/\//, "")} est édité par <Todo>[raison sociale ou nom des porteuses du projet]</Todo>, <Todo>[forme juridique et capital, ou « projet en cours d&apos;immatriculation »]</Todo>.</p>
        <ul>
          <li>Adresse : {s.address}</li>
          <li>Email : {s.contactEmail} · Téléphone : {s.phone}</li>
          <li>Registre du commerce : <Todo>[numéro RC]</Todo> · Identifiant fiscal : <Todo>[IF]</Todo> · ICE : <Todo>[ICE]</Todo></li>
          <li>Directrices de la publication : Malika Tamdy et Safae Laakili</li>
        </ul>
      </section>
      <section>
        <h2>Hébergement</h2>
        <p>Le site est hébergé par <Todo>[nom de l&apos;hébergeur, adresse et téléphone — ex. Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Allemagne]</Todo>.</p>
      </section>
      <section>
        <h2>Propriété intellectuelle</h2>
        <p>Les textes, la charte graphique, le logo et le code de TANGOUIRA sont protégés. Toute reproduction sans autorisation écrite est interdite. Les photographies du Maroc proviennent de Wikimedia Commons et sont utilisées selon leurs licences libres ; auteurs et licences sont listés sur la page <a href="/credits-photos" className="underline">Crédits photos</a>.</p>
      </section>
      <section>
        <h2>Réservations et commandes</h2>
        <p>TANGOUIRA met en relation les voyageurs avec des établissements, guides et artisans. Chaque prestation est exécutée par le prestataire concerné. Une réservation est ferme après confirmation par TANGOUIRA ou par le prestataire. Les annulations sont gratuites jusqu&apos;à 48 heures avant la date prévue, depuis l&apos;espace voyageur. Les commandes de la marketplace sont réglées à la livraison. Les retours sont acceptés sous 30 jours.</p>
      </section>
      <section>
        <h2>Droit applicable</h2>
        <p>Les présentes mentions sont régies par le droit marocain. À défaut d&apos;accord amiable, les tribunaux de <Todo>[ville]</Todo> sont compétents.</p>
      </section>
    </LegalPage>
  );
}
