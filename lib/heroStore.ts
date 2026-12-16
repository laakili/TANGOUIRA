"use client";
// Slides du Hero : stockées en base, manipulées via l'API d'administration.
import type { HeroSlide } from "./heroData";
import { api } from "./client/api";

const BASE = "/api/admin/c/hero_slides";

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const rows = await api<HeroSlide[]>(BASE);
  return rows.map((s, i) => ({ ...s, order: i + 1 }));
}

export async function addHeroSlide(slide: Omit<HeroSlide, "id" | "order">): Promise<HeroSlide> {
  return api<HeroSlide>(BASE, { body: slide });
}

export async function updateHeroSlide(id: string, data: Partial<HeroSlide>): Promise<void> {
  await api(`${BASE}/${id}`, { method: "PATCH", body: data });
}

export async function deleteHeroSlide(id: string): Promise<void> {
  await api(`${BASE}/${id}`, { method: "DELETE" });
}

export async function reorderHeroSlides(id: string, direction: "up" | "down"): Promise<void> {
  await api(`${BASE}/${id}/move`, { body: { direction } });
}

export async function resetHeroToDefault(): Promise<void> {
  await api("/api/admin/hero-reset", { method: "POST" });
}
