import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Plan } from "./planner";

/**
 * Enrichissement optionnel par Claude : réécrit titre, description et libellés
 * du programme construit par le moteur TANGOUIRA, sans changer sa structure.
 * Activé seulement si ANTHROPIC_API_KEY est défini ; sinon le plan local est renvoyé tel quel.
 */

const Rewrite = z.object({
  title: z.string(),
  description: z.string(),
  days: z.array(z.object({
    day: z.number(),
    title: z.string(),
    items: z.array(z.object({ index: z.number(), label: z.string() })),
  })),
});

const SYSTEM = `Tu es le rédacteur voyage de TANGOUIRA, plateforme de tourisme au Maroc.
On te donne un itinéraire déjà planifié (étapes, horaires, prestations réelles du catalogue).
Réécris en français, avec un ton chaleureux et précis :
- un titre accrocheur de moins de 70 caractères ;
- une description de 2 à 3 phrases ;
- pour chaque jour, un titre court et des libellés plus vivants pour chaque élément.
Ne change ni l'ordre, ni le nombre de jours, ni les lieux, ni les noms d'établissements, ni les prix. N'invente aucune prestation.
Pour chaque libellé, renvoie l'index de l'élément d'origine.`;

export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

export async function enrichWithClaude(plan: Omit<Plan, "engine">): Promise<Plan> {
  if (!aiEnabled()) return { ...plan, engine: "tangouira" };
  try {
    const client = new Anthropic({ timeout: 45_000, maxRetries: 1 });
    const compact = {
      title: plan.title, description: plan.description, budget: plan.budget, interests: plan.interests,
      days: plan.program.map((d) => ({ day: d.day, city: d.city, title: d.title, items: d.items.map((it, index) => ({ index, time: it.time, label: it.label })) })),
    };
    const response = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(Rewrite) },
      system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify(compact) }],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) return { ...plan, engine: "tangouira" };
    const out = response.parsed_output;
    const program = plan.program.map((d) => {
      const r = out.days.find((x) => x.day === d.day);
      if (!r) return d;
      return {
        ...d,
        title: r.title || d.title,
        items: d.items.map((it, i) => ({ ...it, label: r.items.find((x) => x.index === i)?.label || it.label })),
      };
    });
    return { ...plan, title: out.title || plan.title, description: out.description || plan.description, program, engine: "claude" };
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) console.warn("[ai] clé API invalide — plan local utilisé");
    else if (e instanceof Anthropic.RateLimitError) console.warn("[ai] limite de débit atteinte — plan local utilisé");
    else if (e instanceof Anthropic.APIError) console.warn(`[ai] erreur API ${e.status} — plan local utilisé`);
    else console.warn("[ai] enrichissement indisponible — plan local utilisé", e);
    return { ...plan, engine: "tangouira" };
  }
}
