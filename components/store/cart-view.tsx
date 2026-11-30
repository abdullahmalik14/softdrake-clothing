"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { formatPrice } from "@/lib/config";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { ProductThumb } from "@/components/store/product-thumb";
import { buttonVariants } from "@/components/ui/button";

export function CartView({ shippingFee, freeShippingThreshold }: { shippingFee: number; freeShippingThreshold: number }) {
  const { items, setQty, remove } = useCart();
  const hydrated = useHydrated();
  const list = hydrated ? items : [];
  const subtotal = cartSubtotal(list);
  const shipping = subtotal === 0 ? 0 : subtotal >= freeShippingThreshold ? 0 : shippingFee;

  // Wait for the persisted bag before drawing, so the page does not jump.
  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (hydrated && list.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <p className="font-serif text-4xl">Your bag is empty</p>
        <Link href="/collections" className={buttonVariants({ className: "mt-8" })}>
          Explore the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="divide-y divide-ink/10 border-y border-ink/10">
        <AnimatePresence initial={false}>
          {list.map((i) => (
            <motion.li key={i.variantId} layout exit={{ opacity: 0, height: 0 }} className="flex gap-5 py-6" data-testid="cart-line">
              <ProductThumb image={i.image} garment={i.garment} color={i.colorHex} name={i.name} className="h-40 w-30 shrink-0 rounded-[2px]" sizes="120px" />
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link href={`/product/${i.slug}`} className="text-lg font-medium">
                      {i.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {i.colorName} · Size {i.size}
                    </p>
                  </div>
                  <button aria-label="Remove" onClick={() => remove(i.variantId)} className="h-fit text-muted hover:text-ink">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-[2px] border border-ink/25">
                    <button className="p-2.5" aria-label="Decrease" onClick={() => setQty(i.variantId, i.quantity - 1)}>
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm">{i.quantity}</span>
                    <button className="p-2.5" aria-label="Increase" onClick={() => setQty(i.variantId, i.quantity + 1)}>
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span>{formatPrice(i.price * i.quantity)}</span>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <aside className="h-fit rounded-[2px] bg-ink p-6 text-paper sm:p-8 lg:sticky lg:top-[104px]">
        <h2 className="font-serif text-[28px] leading-none">Summary</h2>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between"><dt className="text-paper/70">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-paper/70">Shipping</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-paper/20 pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatPrice(subtotal + shipping)}</dd></div>
        </dl>
        <p className="mt-4 text-xs text-paper/70">Payment: Cash on Delivery</p>
        <Link href="/checkout" className={buttonVariants({ variant: "accent", size: "lg", className: "mt-6 w-full" })} data-testid="cart-checkout">
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}
