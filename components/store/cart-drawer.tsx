"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, X } from "lucide-react";
import { formatPrice } from "@/lib/config";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { ProductThumb } from "@/components/store/product-thumb";
import { buttonVariants } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";

export function CartDrawer({ freeShippingThreshold }: { freeShippingThreshold: number }) {
  const { items, open, setOpen, setQty, remove } = useCart();
  const hydrated = useHydrated();
  const list = hydrated ? items : [];
  const subtotal = cartSubtotal(list);
  const left = Math.max(0, freeShippingThreshold - subtotal);
  const pct = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[80] bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            className="fixed right-0 top-0 z-[81] flex h-dvh w-full max-w-[440px] flex-col bg-paper shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Shopping bag"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="font-serif text-[28px] leading-none">
                Bag <span className="align-top font-sans text-xs text-muted">({list.reduce((n, i) => n + i.quantity, 0)})</span>
              </h2>
              <button aria-label="Close" onClick={() => setOpen(false)} className="-mr-3 flex h-11 w-11 items-center justify-center">
                <X className="h-5 w-5" />
              </button>
            </div>
            {list.length > 0 && (
              <div className="border-b border-ink/10 px-6 py-4 text-xs">
                {left > 0 ? <p>Add {formatPrice(left)} more for free shipping</p> : <p>Free shipping unlocked</p>}
                <div className="mt-2 h-1 overflow-hidden rounded-[2px] bg-ink/10">
                  <motion.div className="h-full bg-ink" initial={{ width: 0 }} animate={{ width: `${pct}%` }} />
                </div>
              </div>
            )}
            <div className="flex-1 overflow-y-auto px-6">
              {list.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <p className="font-serif text-4xl">Your bag is empty</p>
                  <p className="max-w-xs text-sm text-muted">Heavyweight fleece and soft knits are waiting.</p>
                  <Link href="/collections" onClick={() => setOpen(false)} className={buttonVariants()}>
                    Explore the collection
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-ink/10">
                  <AnimatePresence initial={false}>
                    {list.map((i) => (
                      <motion.li key={i.variantId} layout exit={{ opacity: 0, x: 40 }} className="flex gap-4 py-5">
                        <ProductThumb image={i.image} garment={i.garment} color={i.colorHex} name={i.name} className="h-32 w-24 shrink-0 rounded-[2px]" sizes="96px" />
                        <div className="flex flex-1 flex-col">
                          <div className="flex justify-between gap-2">
                            <Link href={`/product/${i.slug}`} onClick={() => setOpen(false)} className="font-medium leading-snug">
                              {i.name}
                            </Link>
                            <button aria-label="Remove" onClick={() => remove(i.variantId)} className="text-muted hover:text-ink">
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="mt-1 text-xs text-muted">
                            {i.colorName} · {i.size}
                          </p>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center rounded-[2px] border border-ink/25">
                              <button className="flex h-9 w-9 items-center justify-center" aria-label="Decrease" onClick={() => setQty(i.variantId, i.quantity - 1)}>
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-6 text-center text-sm">{i.quantity}</span>
                              <button className="flex h-9 w-9 items-center justify-center" aria-label="Increase" onClick={() => setQty(i.variantId, i.quantity + 1)}>
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="text-sm">{formatPrice(i.price * i.quantity)}</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
            {list.length > 0 && (
              <div className="space-y-3 border-t border-ink/10 px-6 py-5">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-xs text-muted">Shipping calculated at checkout. Pay cash on delivery.</p>
                <div className="grid grid-cols-2 gap-3">
                  <Link href="/cart" onClick={() => setOpen(false)} className={buttonVariants({ variant: "outline" })}>
                    View bag
                  </Link>
                  <Link href="/checkout" onClick={() => setOpen(false)} className={buttonVariants()} data-testid="drawer-checkout">
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
