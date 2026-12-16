import type { Metadata } from "next";
import { LegalPage, Todo } from "@/components/legal/LegalPage";
import { getSettings } from "@/lib/server/repo";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Page() {
  const s = getSettings();
  return (
    <LegalPage title="Politique de confidentialité" updated="15 décembre 2026">
      <p>TANGOUIRA traite vos données personnelles conformément à la loi n° 09-08 relative à la protection des personnes physiques à l&apos;égard du traitement des données à caractère personnel. Le traitement a fait l&apos;objet d&apos;une déclaration auprès de la CNDP sous le numéro <Todo>[numéro de récépissé CNDP]</Todo>.</p>
      <section>
        <h2>Responsable du traitement</h2>
        <p><Todo>[raison sociale]</Todo>, {s.address}. Contact : {s.contactEmail}.</p>
      </section>
      <section>
        <h2>Données collectées et finalités</h2>
        <ul>
          <li><b>Compte</b> : nom, email, pays, ville, téléphone, mot de passe chiffré. Pour gérer votre espace voyageur.</li>
          <li><b>Réservations et commandes</b> : coordonnées, dates, adresse de livraison, demandes particulières. Pour exécuter la prestation et vous contacter.</li>
          <li><b>Avis</b> : note, commentaire, prénom et pays affichés publiquement après modération.</li>
          <li><b>Newsletter</b> : adresse email, avec votre consentement. Désinscription possible à tout moment.</li>
          <li><b>Formulaire de contact</b> : nom, email, message. Pour répondre à votre demande.</li>
          <li><b>Mesure d&apos;audience</b> : pages vues, appareil, langue du navigateur et site d&apos;origine, comptés de façon agrégée et anonyme. Aucune adresse IP ni identifiant n&apos;est conservé.</li>
        </ul>
      </section>
      <section>
        <h2>Destinataires</h2>
        <p>Vos données de réservation sont transmises uniquement au prestataire concerné (établissement, guide, artisan, transporteur). Elles ne sont jamais vendues. Si l&apos;assistant de voyage utilise un service d&apos;intelligence artificielle, seul le contenu de vos messages lui est transmis.</p>
      </section>
      <section>
        <h2>Durées de conservation</h2>
        <ul>
          <li>Compte : jusqu&apos;à sa suppression, ou 3 ans d&apos;inactivité.</li>
          <li>Réservations et commandes : 10 ans (obligations comptables).</li>
          <li>Messages de contact : 2 ans.</li>
        </ul>
      </section>
      <section>
        <h2>Cookies et stockage local</h2>
        <p>Le site utilise uniquement un cookie de session sécurisé, nécessaire à la connexion. Le panier, les préférences et le comptage anonyme des visites sont conservés dans votre navigateur (stockage local), sans cookie publicitaire ni traceur tiers.</p>
      </section>
      <section>
        <h2>Vos droits</h2>
        <p>Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;opposition et de suppression. Écrivez à {s.contactEmail}. Vous pouvez aussi saisir la CNDP (www.cndp.ma).</p>
      </section>
    </LegalPage>
  );
}
