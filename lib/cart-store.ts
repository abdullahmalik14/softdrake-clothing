"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  size: string;
  colorName: string;
  colorHex: string;
  price: number;
  image?: string | null;
  garment: string;
  quantity: number;
  maxStock: number;
};

type CartState = {
  items: CartItem[];
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Adds a line and opens the drawer unless `open` is false (e.g. while a fly-to-bag animation plays). */
  add: (item: CartItem, opts?: { open?: boolean }) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (item, opts) =>
        set((s) => {
          const open = opts?.open ?? true;
          const existing = s.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              open: open || s.open,
              items: s.items.map((i) =>
                i.variantId === item.variantId ? { ...i, quantity: Math.min(i.quantity + item.quantity, item.maxStock) } : i,
              ),
            };
          }
          return { open: open || s.open, items: [...s.items, { ...item, quantity: Math.min(item.quantity, item.maxStock) }] };
        }),
      setQty: (variantId, qty) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(0, Math.min(qty, i.maxStock)) } : i))
            .filter((i) => i.quantity > 0),
        })),
      remove: (variantId) => set((s) => ({ items: s.items.filter((i) => i.variantId !== variantId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "softdrake-cart", partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.quantity, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((n, i) => n + i.price * i.quantity, 0);
