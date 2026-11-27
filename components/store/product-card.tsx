"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { formatPrice } from "@/lib/config";
import { ProductThumb } from "@/components/store/product-thumb";

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string | null;
  garment: string;
  color: string;
  category: string | null;
  colors: string[];
  soldOut: boolean;
};

export function ProductCard({ p, index = 0 }: { p: CardProduct; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <Link href={`/product/${p.slug}`} className="group block" data-testid="product-card">
        <div className="relative overflow-hidden rounded-2xl">
          <motion.div whileHover={{ scale: 1.04 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <ProductThumb image={p.image} garment={p.garment} color={p.color} name={p.name} className="aspect-[4/5]" artClassName="transition-transform duration-700 group-hover:-rotate-2" />
          </motion.div>
          <div className="absolute left-3 top-3 flex gap-2">
            {p.compareAtPrice && p.compareAtPrice > p.price && (
              <span className="rounded-full bg-[color:var(--color-accent)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-accent-ink)]">
                -{Math.round((1 - p.price / p.compareAtPrice) * 100)}%
              </span>
            )}
            {p.soldOut && <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-paper">Sold out</span>}
          </div>
          <div className="absolute inset-x-3 bottom-3 translate-y-4 rounded-full bg-paper/90 py-2.5 text-center text-xs font-semibold uppercase tracking-[0.18em] opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            View piece
          </div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{p.category}</p>
            <h3 className="mt-1 font-medium leading-snug">{p.name}</h3>
            <div className="mt-2 flex gap-1.5">
              {p.colors.slice(0, 5).map((c) => (
                <span key={c} className="h-3 w-3 rounded-full border border-ink/15" style={{ background: c }} />
              ))}
            </div>
          </div>
          <div className="text-right text-sm">
            <div className="font-semibold">{formatPrice(p.price)}</div>
            {p.compareAtPrice && p.compareAtPrice > p.price && <div className="text-xs text-muted line-through">{formatPrice(p.compareAtPrice)}</div>}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
