import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { SplitReveal } from "@/components/store/motion";
import { Reveal } from "@/components/store/reveal";
import { getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/cards";

export const metadata: Metadata = { title: "New in", description: "The latest winter pieces to land, newest first." };

/** How many of the most recently added products count as "new". */
const NEW_IN_COUNT = 8;

export default async function NewInPage() {
  // No "is_new" flag in the schema: newness is simply the products' created_at, newest first.
  const products = (await getProducts({ sort: "new" })).slice(0, NEW_IN_COUNT);
  const newest = products[0]?.createdAt;
  const landed = newest ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(newest) : null;

  return (
    <div className="pb-10" data-testid="new-in-page">
      <div className="container-wide pt-10 sm:pt-16">
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <span className="text-ink">New in</span>
        </nav>
        <div className="mt-6 grid gap-6 border-b border-ink/12 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow text-muted">Just landed</p>
            <SplitReveal text="New in." className="mt-3 font-serif text-[clamp(3rem,8vw,7.5rem)] leading-[0.92]" />
          </div>
          <div className="lg:col-span-4 lg:justify-self-end">
            <p className="max-w-md text-[15px] leading-relaxed text-muted">
              The {products.length} most recent pieces added to the collection, newest first. When something new arrives, it shows up here first.
            </p>
            {landed && <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/70">Latest drop · {landed}</p>}
          </div>
        </div>
      </div>
      <div className="container-wide">
        {products.length === 0 ? (
          <p className="py-28 text-center font-serif text-4xl">Nothing new yet. Check back soon.</p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-2 gap-y-10 sm:gap-x-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-y-14" data-testid="new-in-grid">
            {products.map((p, i) => (
              <div key={p.id} className="relative">
                <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-[2px] bg-paper/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">New</span>
                <ProductCard p={toCard(p)} index={i} sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" />
              </div>
            ))}
          </div>
        )}
        <Reveal className="mt-24 flex flex-col items-start justify-between gap-6 border-t border-ink/12 pt-10 sm:flex-row sm:items-center">
          <p className="font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">
            Looking for the full <em className="serif-italic">winter</em> line?
          </p>
          <Link href="/collections" className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-ink px-7 text-sm font-semibold text-paper transition-colors hover:bg-ink-deep">
            Browse collections <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>
      </div>
    </div>
  );
}
