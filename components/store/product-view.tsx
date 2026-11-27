"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus, Truck, Banknote, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { formatPrice, site } from "@/lib/config";
import { useCart } from "@/lib/cart-store";
import { Button } from "@/components/ui/button";
import { ProductThumb } from "@/components/store/product-thumb";
import { cn } from "@/lib/utils";

type Variant = { id: string; size: string; colorName: string; colorHex: string; stock: number };
export type ProductViewData = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string[];
  price: number;
  compareAtPrice: number | null;
  images: string[];
  garment: string;
  color: string;
  category: string | null;
  variants: Variant[];
};

export function ProductView({ p }: { p: ProductViewData }) {
  const add = useCart((s) => s.add);
  const colors = React.useMemo(() => {
    const map = new Map<string, string>();
    p.variants.forEach((v) => map.set(v.colorName, v.colorHex));
    return [...map.entries()].map(([name, hex]) => ({ name, hex }));
  }, [p.variants]);
  const sizeOrder = site.commerce.sizes;
  const [color, setColor] = React.useState(colors[0]?.name ?? "");
  const sizes = p.variants
    .filter((v) => v.colorName === color)
    .sort((a, b) => sizeOrder.indexOf(a.size) - sizeOrder.indexOf(b.size));
  const [size, setSize] = React.useState<string>("");
  const [qty, setQty] = React.useState(1);
  const [active, setActive] = React.useState(0);
  const variant = sizes.find((v) => v.size === size);
  const hex = colors.find((c) => c.name === color)?.hex ?? p.color;

  // Gallery: real photos if any, otherwise illustrated views in the chosen colour.
  const slides = p.images.length
    ? p.images.map((src) => ({ key: src, image: src as string | null, rotate: 0 }))
    : [0, -6, 6].map((r, i) => ({ key: `art-${i}`, image: null, rotate: r }));

  function onAdd() {
    if (!variant) {
      toast.error("Please choose a size");
      return;
    }
    if (variant.stock <= 0) return;
    add({
      variantId: variant.id,
      productId: p.id,
      slug: p.slug,
      name: p.name,
      size: variant.size,
      colorName: variant.colorName,
      colorHex: variant.colorHex,
      price: p.price,
      image: p.images[0] ?? null,
      garment: p.garment,
      quantity: qty,
      maxStock: variant.stock,
    });
    toast.success(`${p.name} added to your bag`);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative overflow-hidden rounded-[1.75rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${slides[active]?.key}-${hex}`}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.45 }}
            >
              <ProductThumb
                image={slides[active]?.image}
                garment={p.garment}
                color={hex}
                name={p.name}
                className="aspect-[4/5]"
                artClassName="p-[16%]"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        {slides.length > 1 && (
          <div className="mt-4 grid grid-cols-4 gap-3">
            {slides.map((s, i) => (
              <button
                key={s.key}
                onClick={() => setActive(i)}
                className={cn("overflow-hidden rounded-xl ring-offset-2 ring-offset-paper transition", active === i ? "ring-2 ring-ink" : "opacity-70 hover:opacity-100")}
                aria-label={`Image ${i + 1}`}
              >
                <div style={{ transform: `rotate(${s.rotate}deg)` }}>
                  <ProductThumb image={s.image} garment={p.garment} color={hex} name={p.name} className="aspect-square" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[color:var(--color-accent)]">{p.category}</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-6xl">{p.name}</h1>
        <div className="mt-4 flex items-baseline gap-3">
          <span className="text-2xl font-semibold">{formatPrice(p.price)}</span>
          {p.compareAtPrice && p.compareAtPrice > p.price && <span className="text-muted line-through">{formatPrice(p.compareAtPrice)}</span>}
        </div>
        <p className="mt-6 leading-relaxed text-ink/80">{p.description}</p>

        <div className="mt-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em]">
            Colour <span className="ml-2 font-normal normal-case tracking-normal text-muted">{color}</span>
          </div>
          <div className="mt-3 flex gap-3">
            {colors.map((c) => (
              <button
                key={c.name}
                onClick={() => {
                  setColor(c.name);
                  setSize("");
                }}
                aria-label={c.name}
                className={cn("h-9 w-9 rounded-full border border-ink/20 ring-offset-2 ring-offset-paper transition", color === c.name && "ring-2 ring-ink")}
                style={{ background: c.hex }}
              />
            ))}
          </div>
        </div>

        <div className="mt-8">
          <div className="text-xs font-semibold uppercase tracking-[0.18em]">Size</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((v) => (
              <button
                key={v.id}
                disabled={v.stock <= 0}
                onClick={() => {
                  setSize(v.size);
                  setQty(1);
                }}
                data-testid={`size-${v.size}`}
                className={cn(
                  "relative h-11 min-w-14 rounded-full border px-4 text-sm font-medium transition",
                  size === v.size ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink",
                  v.stock <= 0 && "cursor-not-allowed text-muted line-through opacity-50",
                )}
              >
                {v.size}
              </button>
            ))}
          </div>
          <p className="mt-2 h-5 text-xs text-muted">
            {variant ? (variant.stock <= 5 ? `Only ${variant.stock} left in ${variant.size}` : "In stock — ready to ship") : ""}
          </p>
        </div>

        <div className="mt-4 flex gap-3">
          <div className="flex items-center rounded-full border border-ink/20">
            <button className="p-3.5" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-6 text-center">{qty}</span>
            <button className="p-3.5" aria-label="Increase" onClick={() => setQty((q) => Math.min(variant?.stock ?? 10, q + 1))}>
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <Button size="lg" className="flex-1" onClick={onAdd} disabled={variant ? variant.stock <= 0 : false} data-testid="add-to-cart">
            {variant && variant.stock <= 0 ? "Sold out" : "Add to bag"}
          </Button>
        </div>

        <ul className="mt-8 space-y-3 rounded-2xl border border-ink/10 p-5 text-sm">
          <li className="flex gap-3"><Banknote className="h-5 w-5 text-[color:var(--color-accent)]" /> Cash on delivery — pay when it arrives</li>
          <li className="flex gap-3"><Truck className="h-5 w-5 text-[color:var(--color-accent)]" /> Free shipping over {formatPrice(site.commerce.freeShippingThreshold)}</li>
          <li className="flex gap-3"><RotateCcw className="h-5 w-5 text-[color:var(--color-accent)]" /> {site.commerce.returnDays}-day size exchange</li>
        </ul>

        {p.details.length > 0 && (
          <details className="group mt-6 border-t border-ink/10 pt-5" open>
            <summary className="cursor-pointer list-none text-xs font-semibold uppercase tracking-[0.18em]">Details & care</summary>
            <ul className="mt-4 space-y-2 text-sm text-ink/80">
              {p.details.map((d) => (
                <li key={d} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[color:var(--color-accent)]" /> {d}</li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
