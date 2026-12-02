"use client";

import { useCallback, useState } from "react";
import { useCart, type CartItem } from "@/lib/cart-store";
import { bumpBag, flyToBag } from "@/lib/fly-to-bag";

/**
 * Shared add-to-bag: the product image flies into the bag icon, the count
 * bumps, then the cart drawer opens — same sequence as the homepage rail.
 */
let locked = false;

export function useFlyToBag() {
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [flying, setFlying] = useState(false);

  const addWithFly = useCallback(
    async (item: CartItem, source?: Element | null) => {
      if (locked) return;
      locked = true;
      setFlying(true);
      try {
        await flyToBag({ source, src: item.image });
        add(item, { open: false });
        bumpBag();
        window.setTimeout(() => setOpen(true), 420);
      } finally {
        locked = false;
        setFlying(false);
      }
    },
    [add, setOpen],
  );

  return { addWithFly, flying };
}
