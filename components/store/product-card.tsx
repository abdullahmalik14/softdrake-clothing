"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { formatPrice, site } from "@/lib/config";
import { useFlyToBag } from "@/hooks/use-fly-to-bag";
import { ProductThumb } from "@/components/store/product-thumb";
import { cn } from "@/lib/utils";

export type QuickVariant = { id: string; size: string; colorName: string; colorHex: string; stock: number };

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  hoverImage?: string | null;
  garment: string;
  color: string;
  category: string | null;
  colors: string[];
  soldOut: boolean;
  quick?: QuickVariant[];
};

export function ProductCard({ p, index = 0, sizes = "(min-width: 1024px) 25vw, 50vw" }: { p: CardProduct; index?: number; sizes?: string }) {
  const { addWithFly, flying } = useFlyToBag();
  const thumbRef = React.useRef<HTMLDivElement>(null);
  const [quickOpen, setQuickOpen] = React.useState(false);
  const order = site.commerce.sizes as readonly string[];
  const quick = [...(p.quick ?? [])].sort((a, b) => order.indexOf(a.size) - order.indexOf(b.size));
  const onSale = p.compareAtPrice != null && p.compareAtPrice > p.price;

  function quickAdd(v: QuickVariant) {
    if (v.stock <= 0 || flying) return;
    void addWithFly(
      {
        variantId: v.id,
        productId: p.id,
        slug: p.slug,
        name: p.name,
        size: v.size,
        colorName: v.colorName,
        colorHex: v.colorHex,
        price: p.price,
        image: p.image,
        garment: p.garment,
        quantity: 1,
        maxStock: v.stock,
      },
      thumbRef.current,
    );
    setQuickOpen(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group/card relative"
      onMouseLeave={() => setQuickOpen(false)}
    >
      <div ref={thumbRef} data-fly-source className="relative overflow-hidden rounded-[2px] bg-stone">
        <Link href={`/product/${p.slug}`} className="block" data-testid="product-card" aria-label={p.name}>
          <div className="relative aspect-[3/4]">
            <ProductThumb
              image={p.image}
              garment={p.garment}
              color={p.color}
              name={p.name}
              sizes={sizes}
              className="absolute inset-0"
              imgClassName="transition-transform duration-500 ease-luxe group-hover/card:scale-[1.03]"
            />
            {p.hoverImage && (
              <ProductThumb
                image={p.hoverImage}
                garment={p.garment}
                color={p.color}
                name={`${p.name} — alternate view`}
                sizes={sizes}
                className="absolute inset-0 opacity-0 transition-opacity duration-500 ease-luxe group-hover/card:opacity-100"
                imgClassName="transition-transform duration-500 ease-luxe group-hover/card:scale-[1.03]"
              />
            )}
          </div>
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex gap-1.5">
          {onSale && (
            <span className="rounded-[2px] bg-ink px-2.5 py-1 text-[10px] font-semibold text-paper">
              −{Math.round((1 - p.price / p.compareAtPrice!) * 100)}%
            </span>
          )}
          {p.soldOut && <span className="rounded-[2px] bg-paper px-2.5 py-1 text-[10px] font-semibold text-ink">Sold out</span>}
        </div>

        {!p.soldOut && quick.length > 0 && (
          <>
            {/* Desktop: sizes slide up on hover */}
            <div className="absolute inset-x-2 bottom-2 hidden translate-y-[calc(100%+12px)] rounded-[2px] bg-paper/95 p-2 backdrop-blur transition-transform duration-500 ease-luxe group-hover/card:translate-y-0 md:block">
              <p className="pb-2 pt-1 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-muted">Quick add</p>
              <div className="flex flex-wrap justify-center gap-1">
                {quick.map((v) => (
                  <button
                    key={v.id}
                    disabled={v.stock <= 0}
                    onClick={() => quickAdd(v)}
                    className="h-8 min-w-9 rounded-[2px] px-2 text-xs font-medium transition hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:text-ink/30 disabled:line-through disabled:hover:bg-transparent"
                    data-testid="quick-add-size"
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>
            {/* Touch: + button opens sizes */}
            <button
              onClick={() => setQuickOpen((o) => !o)}
              aria-label={`Quick add ${p.name}`}
              className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-[2px] bg-paper/95 shadow-sm md:hidden"
            >
              <Plus className={cn("h-4 w-4 transition-transform", quickOpen && "rotate-45")} />
            </button>
            {quickOpen && (
              <div className="absolute inset-x-2 bottom-13 flex flex-wrap justify-center gap-1 rounded-[2px] bg-paper/95 p-1.5 backdrop-blur md:hidden">
                {quick.map((v) => (
                  <button key={v.id} disabled={v.stock <= 0} onClick={() => quickAdd(v)} className="h-9 min-w-10 px-2 text-xs font-medium disabled:text-ink/30 disabled:line-through">
                    {v.size}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <Link href={`/product/${p.slug}`} className="mt-3 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-semibold sm:text-sm">{p.name}</h3>
          <p className="mt-0.5 text-[12px] text-muted">{p.category}</p>
        </div>
        <div className="shrink-0 text-right text-[13px] sm:text-sm">
          <div className={cn(onSale && "text-accent")}>{formatPrice(p.price)}</div>
          {onSale && <div className="text-[11px] text-muted line-through">{formatPrice(p.compareAtPrice!)}</div>}
        </div>
      </Link>
      {p.colors.length > 1 && (
        <div className="mt-2 flex gap-1.5 px-1 pb-1">
          {p.colors.slice(0, 5).map((c) => (
            <span key={c} className="h-2.5 w-2.5 rounded-full ring-1 ring-ink/15" style={{ background: c }} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
