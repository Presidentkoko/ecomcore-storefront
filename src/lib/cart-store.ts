"use client";

import { useSyncExternalStore } from "react";
import type { CartLine } from "./pricing";

// The cart lives in the browser (localStorage) and only holds SKUs, quantities
// and the membership choice. Prices are always looked up from the catalog, and
// the checkout route re-prices everything on the server.

export type CartState = { lines: CartLine[]; member: boolean };

const STORAGE_KEY = "nordlys-cart-v1";
const EMPTY: CartState = { lines: [], member: false };

let state: CartState | null = null;
const listeners = new Set<() => void>();

function read(): CartState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<CartState>;
    return {
      lines: Array.isArray(parsed.lines) ? parsed.lines : [],
      member: parsed.member === true,
    };
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): CartState {
  if (state === null) state = read();
  return state;
}

function getServerSnapshot(): CartState {
  return EMPTY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep several open tabs in sync.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      state = read();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function setState(next: CartState) {
  state = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or storage full: the cart still works for this page view.
  }
  listeners.forEach((l) => l());
}

export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function quantityInCart(cart: CartState, sku: string): number {
  return cart.lines.find((l) => l.sku === sku)?.quantity ?? 0;
}

export const cartActions = {
  add(sku: string, quantity: number, maxStock: number) {
    const current = getSnapshot();
    const existing = quantityInCart(current, sku);
    const next = Math.min(existing + quantity, maxStock);
    if (next <= 0) return;
    cartActions.setQuantity(sku, next);
  },
  setQuantity(sku: string, quantity: number) {
    const current = getSnapshot();
    const lines =
      quantity <= 0
        ? current.lines.filter((l) => l.sku !== sku)
        : current.lines.some((l) => l.sku === sku)
          ? current.lines.map((l) => (l.sku === sku ? { sku, quantity } : l))
          : [...current.lines, { sku, quantity }];
    setState({ ...current, lines });
  },
  remove(sku: string) {
    cartActions.setQuantity(sku, 0);
  },
  setMember(member: boolean) {
    setState({ ...getSnapshot(), member });
  },
  clear() {
    setState({ ...getSnapshot(), lines: [] });
  },
};

export const CART_OPEN_EVENT = "cart:open";

export function openCartDrawer() {
  window.dispatchEvent(new Event(CART_OPEN_EVENT));
}
