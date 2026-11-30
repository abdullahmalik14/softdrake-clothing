import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/store/product-card";
import { ShopFilters } from "@/components/store/shop-filters";
import { SplitReveal } from "@/components/store/motion";
import { site } from "@/lib/config";
import { getCategories, getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/cards";

export const metadata: Metadata = { title: "Collections", description: "The full winter catalogue: jackets, hoodies, sweatshirts, knitwear, t-shirts and trousers." };

export default async function CollectionsPage({ searchParams }: PageProps<"/collections">) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const q = pick("q")?.slice(0, 80);
  const [products, categories] = await Promise.all([
    getProducts({ category: pick("category"), q, sort: pick("sort"), size: pick("size") }),
    getCategories(),
  ]);
  const current = categories.find((c) => c.slug === pick("category"));
  const title = q ? `“${q}”` : (current?.name ?? "The Collection");

  return (
    <div className="pb-10">
      <div className="container-wide pt-10 sm:pt-16">
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <Link href="/collections" className="hover:text-ink">Collections</Link>
          {current && (
            <>
              <span>/</span>
              <span className="text-ink">{current.name}</span>
            </>
          )}
        </nav>
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-end">
          <SplitReveal key={title} text={title} className="font-serif text-[clamp(3rem,8vw,7.5rem)] leading-[0.92] lg:col-span-8" />
          <p className="max-w-md text-[15px] leading-relaxed text-muted lg:col-span-4 lg:justify-self-end">
            {current?.description || (q ? `Results for your search across the ${site.brand.shortName} collection.` : site.brand.description)}
          </p>
        </div>
      </div>
      <Suspense>
        <ShopFilters categories={categories.map((c) => ({ name: c.name, slug: c.slug }))} sizes={site.commerce.sizes} count={products.length} />
      </Suspense>
      <div className="container-wide">
        {products.length === 0 ? (
          <div className="py-28 text-center">
            <p className="font-serif text-4xl">Nothing matches yet.</p>
            <p className="mt-3 text-muted">Try another category, size or search.</p>
            <Link href="/collections" className="mt-8 inline-block border-b border-ink pb-1 text-[12px] font-medium uppercase tracking-[0.16em]">Clear filters</Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-2 gap-y-10 sm:gap-x-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-y-14" data-testid="shop-grid">
            {products.map((p, i) => (
              <ProductCard key={p.id} p={toCard(p)} index={i} sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
