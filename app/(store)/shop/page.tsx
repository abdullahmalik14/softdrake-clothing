import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCard } from "@/components/store/product-card";
import { ShopFilters } from "@/components/store/shop-filters";
import { site } from "@/lib/config";
import { getCategories, getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/cards";

export const metadata: Metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const [products, categories] = await Promise.all([
    getProducts({ category: pick("category"), q: pick("q")?.slice(0, 80), sort: pick("sort"), size: pick("size") }),
    getCategories(),
  ]);
  const current = categories.find((c) => c.slug === pick("category"));

  return (
    <div className="mx-auto max-w-7xl px-5 pb-10 pt-10 sm:px-8 sm:pt-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[color:var(--color-accent)]">{site.brand.name}</p>
      <h1 className="mt-3 font-serif text-5xl sm:text-7xl">{current?.name ?? "The Collection"}</h1>
      {current?.description && <p className="mt-3 max-w-xl text-muted">{current.description}</p>}
      <div className="mt-10">
        <Suspense>
          <ShopFilters categories={categories.map((c) => ({ name: c.name, slug: c.slug }))} sizes={site.commerce.sizes} />
        </Suspense>
      </div>
      <p className="mt-8 text-sm text-muted">{products.length} {products.length === 1 ? "piece" : "pieces"}</p>
      {products.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif text-3xl">Nothing matches yet.</p>
          <p className="mt-2 text-muted">Try another category, size or search.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => (
            <ProductCard key={p.id} p={toCard(p)} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
