"use client";

import { useSyncExternalStore } from "react";
import type { CartLine, CustomizationSelection } from "./types";

/**
 * Per-tab table session and cart. Stored in sessionStorage because it is
 * ephemeral: it belongs to one sitting at one table, not to an account.
 */
interface SessionState {
  restaurantSlug: string | null;
  table: { token: string; label: string } | null;
  lines: CartLine[];
  favourites: string[];
}

const STORAGE_KEY = "mynu:table-session:v1";
const EMPTY: SessionState = { restaurantSlug: null, table: null, lines: [], favourites: [] };
export const MAX_QUANTITY_PER_DISH = 20;

let state: SessionState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...EMPTY, ...(JSON.parse(raw) as Partial<SessionState>) };
  } catch {
    state = EMPTY;
  }
}

function commit(next: SessionState) {
  state = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable in private modes; keep the in-memory state.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  load();
  return state;
}

function getServerSnapshot() {
  return EMPTY;
}

export function lineIdFor(dishId: string, selection: CustomizationSelection, instructions?: string) {
  const normalized = Object.keys(selection)
    .sort()
    .map((k) => `${k}=${[...selection[k]].sort().join("+")}`)
    .join("&");
  return `${dishId}|${normalized}|${(instructions ?? "").trim().toLowerCase()}`;
}

function quantityForDish(lines: CartLine[], dishId: string, exceptLineId?: string) {
  return lines.filter((l) => l.dishId === dishId && l.lineId !== exceptLineId).reduce((s, l) => s + l.quantity, 0);
}

export const cartActions = {
  bindTable(restaurantSlug: string, table: { token: string; label: string }) {
    load();
    const sameRestaurant = state.restaurantSlug === restaurantSlug;
    commit({
      ...state,
      restaurantSlug,
      table,
      lines: sameRestaurant ? state.lines : [],
    });
  },
  add(line: Omit<CartLine, "lineId">) {
    load();
    const lineId = lineIdFor(line.dishId, line.selection, line.instructions);
    const room = MAX_QUANTITY_PER_DISH - quantityForDish(state.lines, line.dishId);
    if (room <= 0) return false;
    const existing = state.lines.find((l) => l.lineId === lineId);
    const lines = existing
      ? state.lines.map((l) =>
          l.lineId === lineId ? { ...l, quantity: l.quantity + Math.min(line.quantity, room) } : l,
        )
      : [...state.lines, { ...line, lineId, quantity: Math.min(line.quantity, room) }];
    commit({ ...state, lines });
    return true;
  },
  setQuantity(lineId: string, quantity: number) {
    load();
    const line = state.lines.find((l) => l.lineId === lineId);
    if (!line) return;
    if (quantity <= 0) {
      commit({ ...state, lines: state.lines.filter((l) => l.lineId !== lineId) });
      return;
    }
    const room = MAX_QUANTITY_PER_DISH - quantityForDish(state.lines, line.dishId, lineId);
    const next = Math.min(quantity, room);
    commit({ ...state, lines: state.lines.map((l) => (l.lineId === lineId ? { ...l, quantity: next } : l)) });
  },
  remove(lineId: string) {
    load();
    commit({ ...state, lines: state.lines.filter((l) => l.lineId !== lineId) });
  },
  clear() {
    load();
    commit({ ...state, lines: [] });
  },
  toggleFavourite(dishId: string) {
    load();
    const has = state.favourites.includes(dishId);
    commit({
      ...state,
      favourites: has ? state.favourites.filter((id) => id !== dishId) : [...state.favourites, dishId],
    });
  },
};

export function useTableSession() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const itemCount = s.lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = s.lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);
  return { ...s, itemCount, subtotal };
}
