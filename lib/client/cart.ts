"use client";
import { useSyncExternalStore } from "react";

export interface CartLine { productId: string; name: string; price: number; image?: string; quantity: number; stock: number; artisan?: string }

const KEY = "tgr_cart_v1";
let lines: CartLine[] = [];
let loaded = false;
let drawerOpen = false;
const listeners = new Set<() => void>();
let snapshot = { lines, open: drawerOpen };

function emit() {
  snapshot = { lines, open: drawerOpen };
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* stockage indisponible */ }
  listeners.forEach((l) => l());
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { lines = JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { lines = []; }
  snapshot = { lines, open: drawerOpen };
}

export const cart = {
  add(item: Omit<CartLine, "quantity">, quantity = 1) {
    ensureLoaded();
    const existing = lines.find((l) => l.productId === item.productId);
    lines = existing
      ? lines.map((l) => (l.productId === item.productId ? { ...l, quantity: Math.min(l.stock, l.quantity + quantity) } : l))
      : [...lines, { ...item, quantity: Math.min(item.stock, quantity) }];
    drawerOpen = true;
    emit();
  },
  setQty(productId: string, quantity: number) {
    lines = lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.max(1, Math.min(l.stock, quantity)) } : l));
    emit();
  },
  remove(productId: string) { lines = lines.filter((l) => l.productId !== productId); emit(); },
  clear() { lines = []; emit(); },
  open() { drawerOpen = true; emit(); },
  close() { drawerOpen = false; emit(); },
};

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const SERVER = { lines: [] as CartLine[], open: false };

export function useCart() {
  const s = useSyncExternalStore(subscribe, () => { ensureLoaded(); return snapshot; }, () => SERVER);
  const count = s.lines.reduce((a, l) => a + l.quantity, 0);
  const subtotal = s.lines.reduce((a, l) => a + l.quantity * l.price, 0);
  return { ...s, count, subtotal };
}
