import Anthropic from "@anthropic-ai/sdk";
import {
  getDestinations, getAccommodations, getActivities, getProducts, getFanExperience, getRestaurants, getTours, searchAll, repo,
} from "./repo";
import { aiEnabled } from "./ai";

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatLink = { label: string; href: string };
export type ChatReply = { reply: string; links: ChatLink[]; engine: "tangouira" | "claude" };

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

function cityIn(q: string) {
  return getDestinations().find((d) => q.includes(norm(d.name.split(/[ &]/)[0])) || q.includes(norm(d.slug)));
}

/** Réponses construites à partir du catalogue réel (aucune donnée inventée). */
export function ruleBasedReply(message: string): ChatReply {
  const q = norm(message);
  const city = cityIn(q);
  const links: ChatLink[] = [];

  const ref = message.toUpperCase().match(/TGR-[A-Z]\d{4,6}/);
  if (ref) {
    const r = repo.reservations().findBy("ref", ref[0]);
    if (!r) return { reply: `Je ne trouve pas de réservation ${ref[0]}. Vérifiez la référence reçue par email.`, links: [{ label: "Suivre une réservation", href: "/reservation" }], engine: "tangouira" };
    return { reply: `La réservation ${r.ref} (${r.itemName}) est actuellement **${r.status}**. Pour des raisons de confidentialité, saisissez aussi votre email sur la page de suivi pour voir le détail.`, links: [{ label: "Voir ma réservation", href: `/reservation?ref=${r.ref}` }], engine: "tangouira" };
  }

  if (has(q, "riad", "hotel", "heberg", "dormir", "loger", "nuit")) {
    let list = getAccommodations();
    if (city) list = list.filter((a) => a.destinationId === city.id);
    let label = "parmi les mieux notés";
    if (has(q, "pas cher", "economique", "budget", "petit prix")) { list = list.sort((a, b) => a.pricePerNight - b.pricePerNight); label = "du moins cher au plus cher"; }
    else if (has(q, "luxe", "5 etoiles", "prestige")) { list = list.sort((a, b) => b.pricePerNight - a.pricePerNight); label = "parmi les plus prestigieux"; }
    else list = list.sort((a, b) => b.rating - a.rating);
    const top = list.slice(0, 4);
    if (!top.length) return { reply: `Je n'ai pas encore d'hébergement référencé${city ? ` à ${city.name}` : ""}. Voici tout le catalogue :`, links: [{ label: "Tous les hébergements", href: "/reserver/hebergements" }], engine: "tangouira" };
    top.forEach((a) => links.push({ label: `${a.name} — ${a.pricePerNight} MAD/nuit`, href: `/reserver/hebergements?q=${encodeURIComponent(a.name)}` }));
    return { reply: `🏨 Voici ${top.length} hébergement${top.length > 1 ? "s" : ""}${city ? ` à ${city.name}` : ""} ${label} :\n\n${top.map((a) => `• **${a.name}** (${a.type}) — ★ ${a.rating}, ${a.pricePerNight.toLocaleString("fr-FR")} MAD/nuit · ${a.location}`).join("\n")}\n\nVous pouvez réserver directement en ligne, annulation gratuite jusqu'à 48 h avant.`, links, engine: "tangouira" };
  }

  if (has(q, "restaurant", "manger", "diner", "dejeuner", "table", "cuisine", "tajine")) {
    let list = getRestaurants();
    if (city) list = list.filter((r) => norm(city.name).startsWith(norm(r.city)));
    const top = list.sort((a, b) => b.rating - a.rating).slice(0, 4);
    top.forEach((r) => links.push({ label: r.name, href: `/reserver/restaurants?q=${encodeURIComponent(r.name)}` }));
    return { reply: top.length ? `🍽️ Mes tables préférées${city ? ` à ${city.name}` : ""} :\n\n${top.map((r) => `• **${r.name}** (${r.city}) — ${r.speciality}, ~${r.avgPrice} MAD/pers.${r.reservable ? "" : " · sans réservation"}`).join("\n")}` : "Je n'ai pas encore de restaurant référencé dans cette ville.", links, engine: "tangouira" };
  }

  if (has(q, "activite", "excursion", "faire", "randonnee", "surf", "desert", "hammam", "montgolfiere", "cours")) {
    let list = getActivities();
    if (city) list = list.filter((a) => a.destinationId === city.id);
    if (has(q, "desert", "dune", "sahara")) list = list.filter((a) => a.category === "Désert");
    const top = list.sort((a, b) => b.reviews - a.reviews).slice(0, 4);
    top.forEach((a) => links.push({ label: `${a.name} — ${a.price} MAD`, href: `/reserver/activites?q=${encodeURIComponent(a.name)}` }));
    return { reply: top.length ? `🎯 Les expériences les plus réservées${city ? ` à ${city.name}` : ""} :\n\n${top.map((a) => `• **${a.name}** — ${a.duration}, ${a.price} MAD/pers. (★ ${a.rating})`).join("\n")}` : "Aucune activité ne correspond, voici le catalogue complet.", links: links.length ? links : [{ label: "Toutes les activités", href: "/reserver/activites" }], engine: "tangouira" };
  }

  if (has(q, "itineraire", "planif", "programme", "circuit", "jours", "sejour")) {
    const days = Number(q.match(/(\d{1,2})\s*j/)?.[1] ?? 0);
    return { reply: `✨ Je peux composer votre voyage jour par jour${days ? ` pour ${days} jours` : ""} : choisissez la durée, le budget et vos centres d'intérêt, puis le planificateur sélectionne étapes, hébergements, activités et restaurants du catalogue, avec une estimation du budget.`, links: [{ label: "Créer mon itinéraire", href: "/itineraires/creer" }, { label: "Circuits prêts à partir", href: "/itineraires" }], engine: "tangouira" };
  }

  if (has(q, "artisan", "souvenir", "rapporter", "acheter", "cadeau", "tapis", "zellige", "argan", "cuir")) {
    const list = getProducts().filter((p) => !q.match(/tapis|zellige|argan|cuir/) || norm(`${p.name} ${p.category}`).match(new RegExp(q.match(/tapis|zellige|argan|cuir/)![0])));
    const top = list.sort((a, b) => (b as { sales?: number }).sales! - (a as { sales?: number }).sales!).slice(0, 4);
    top.forEach((p) => links.push({ label: `${p.name} — ${p.price} MAD`, href: `/marketplace/produit/${p.id}` }));
    return { reply: `🏺 Nos meilleures ventes, fabriquées par des artisans vérifiés :\n\n${top.map((p) => `• **${p.name}** — ${p.price} MAD, par ${p.artisanName} (${p.region})`).join("\n")}\n\nLivraison au Maroc et en Europe, offerte dès 1 500 MAD.`, links, engine: "tangouira" };
  }

  if (has(q, "coupe du monde", "cdm", "2030", "match", "stade", "supporter", "foot")) {
    const fx = getFanExperience();
    fx.packs.forEach((p) => links.push({ label: `${p.name} — ${p.price} MAD`, href: "/fan-experience-2030#packs" }));
    return { reply: `⚽ Coupe du Monde 2030 : ${fx.hostCities.length} villes hôtes (${fx.hostCities.map((c) => c.name).join(", ")}).\n\nNos packs supporters :\n${fx.packs.map((p) => `• **${p.name}** — ${p.duration}, ${p.price.toLocaleString("fr-FR")} MAD · ${Math.max(0, (p.stock ?? 0) - (p.sold ?? 0)).toLocaleString("fr-FR")} places restantes`).join("\n")}`, links, engine: "tangouira" };
  }

  if (has(q, "360", "virtuel", "visite")) {
    const tours = getTours().filter((t) => !city || t.destinationId === city.id).sort((a, b) => b.viewCount - a.viewCount).slice(0, 4);
    tours.forEach((t) => links.push({ label: t.title, href: `/360/visites/${t.id}` }));
    return { reply: `🥽 Visites immersives${city ? ` à ${city.name}` : ""} disponibles :\n\n${tours.map((t) => `• **${t.title}** (${t.destinationName})`).join("\n")}`, links, engine: "tangouira" };
  }

  if (city) {
    links.push({ label: `Découvrir ${city.name}`, href: `/explorer/destinations/${city.slug}` });
    return { reply: `📍 **${city.name}** — ${city.tagline}.\n\n${city.description}\n\nIncontournables : ${city.highlights.join(", ")}.\nMeilleure saison : ${city.bestSeason}.`, links, engine: "tangouira" };
  }

  if (has(q, "destination", "populaire", "visiter", "ou aller", "conseil")) {
    const top = getDestinations().sort((a, b) => b.rating - a.rating).slice(0, 5);
    top.forEach((d) => links.push({ label: d.name, href: `/explorer/destinations/${d.slug}` }));
    return { reply: `🏙️ Les destinations les mieux notées par nos voyageurs :\n\n${top.map((d) => `• **${d.name}** — ${d.tagline} (★ ${d.rating})`).join("\n")}`, links, engine: "tangouira" };
  }

  const hits = searchAll(message, 4);
  if (hits.length) {
    hits.slice(0, 5).forEach((h) => links.push({ label: `${h.type} : ${h.label}`, href: h.href }));
    return { reply: "Voici ce que j'ai trouvé sur TANGOUIRA :", links, engine: "tangouira" };
  }
  return { reply: "Je peux vous aider à choisir une destination, trouver un riad, réserver une activité, composer un itinéraire ou suivre une réservation (donnez-moi sa référence TGR-…). Que cherchez-vous ?", links: [], engine: "tangouira" };
}

function catalogContext() {
  const d = getDestinations().map((x) => `${x.name} (${x.region}) — ${x.tagline}; incontournables: ${x.highlights.join(", ")}; saison: ${x.bestSeason}; /explorer/destinations/${x.slug}`);
  const a = getAccommodations().map((x) => `${x.name} [${x.type}] ${x.pricePerNight} MAD/nuit ★${x.rating} — ${x.location}`);
  const ac = getActivities().map((x) => `${x.name} — ${x.destination}, ${x.duration}, ${x.price} MAD/pers.`);
  const r = getRestaurants().map((x) => `${x.name} — ${x.city}, ${x.speciality}, ~${x.avgPrice} MAD${x.reservable ? "" : " (sans réservation)"}`);
  const p = getProducts().map((x) => `${x.name} — ${x.price} MAD (${x.artisanName}) /marketplace/produit/${x.id}`);
  const fx = getFanExperience().packs.map((x) => `${x.name} — ${x.price} MAD, ${x.duration}`);
  return `DESTINATIONS\n${d.join("\n")}\n\nHÉBERGEMENTS (/reserver/hebergements)\n${a.join("\n")}\n\nACTIVITÉS (/reserver/activites)\n${ac.join("\n")}\n\nRESTAURANTS (/reserver/restaurants)\n${r.join("\n")}\n\nARTISANAT\n${p.join("\n")}\n\nPACKS CDM 2030 (/fan-experience-2030)\n${fx.join("\n")}\n\nAUTRES PAGES: /itineraires/creer (planificateur), /360/visites, /reservation (suivi), /contact`;
}

const SYSTEM = `Tu es l'assistant voyage de TANGOUIRA, plateforme de tourisme au Maroc. Réponds en français (ou dans la langue de l'utilisateur), avec chaleur et concision : 120 mots maximum, puces si utile.
Appuie-toi uniquement sur le catalogue ci-dessous pour citer des établissements, prix ou liens ; n'invente aucun nom ni tarif. Si l'information manque, dis-le et oriente vers la page adaptée.
Pour le statut d'une réservation, renvoie vers /reservation.`;

export async function assistantReply(history: ChatTurn[]): Promise<ChatReply> {
  const last = history[history.length - 1]?.content ?? "";
  const local = ruleBasedReply(last);
  if (!aiEnabled() || /TGR-[A-Z]\d{4,6}/i.test(last)) return local;
  try {
    const client = new Anthropic({ timeout: 30_000, maxRetries: 1 });
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system: [{ type: "text", text: `${SYSTEM}\n\n${catalogContext()}`, cache_control: { type: "ephemeral" } }],
      messages: history.slice(-10).map((m) => ({ role: m.role, content: m.content })),
    });
    if (response.stop_reason === "refusal") return local;
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n").trim();
    return text ? { reply: text, links: local.links, engine: "claude" } : local;
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.warn(`[assistant] erreur API ${e.status} — réponse locale`);
    else console.warn("[assistant] indisponible — réponse locale");
    return local;
  }
}
