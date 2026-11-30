import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/store/reveal";
import { SplitReveal } from "@/components/store/motion";
import { ProductThumb } from "@/components/store/product-thumb";
import { formatPrice } from "@/lib/config";
import { getProducts, type ProductWithRelations } from "@/lib/catalog";
import { LOOKS } from "@/lib/looks";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Lookbook", description: "Six winter looks, styled in the studio. Shop every piece." };

const pad = (n: number) => String(n).padStart(2, "0");

export default async function LookbookPage() {
  const all = await getProducts();
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const looks = LOOKS.map((l) => ({ ...l, pieces: l.slugs.map((s) => bySlug.get(s)).filter((p): p is ProductWithRelations => Boolean(p)) })).filter((l) => l.pieces.length);

  return (
    <div data-testid="lookbook-page">
      <div className="container-wide pt-10 sm:pt-16">
        <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <span className="text-ink">Lookbook</span>
        </nav>
        <div className="mt-6 grid gap-6 border-b border-ink/12 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow text-muted">Winter {new Date().getFullYear()} · Studio</p>
            <SplitReveal text="The Lookbook." className="mt-3 font-serif text-[clamp(3rem,8vw,7.5rem)] leading-[0.92]" />
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-muted lg:col-span-4 lg:justify-self-end">
            {looks.length} complete outfits, styled from the collection. Every piece in every look is in stock to order, cash on delivery.
          </p>
        </div>
        {/* look index */}
        <div className="no-scrollbar -mx-5 flex gap-8 overflow-x-auto px-5 py-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink/60 md:mx-0 md:px-0">
          {looks.map((l, i) => (
            <a key={l.id} href={`#${l.id}`} className="shrink-0 transition-colors hover:text-ink">
              {pad(i + 1)} · {l.title}
            </a>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-3 sm:space-y-4">
        {looks.map((l, i) => {
          const flip = i % 2 === 1;
          const total = l.pieces.reduce((s, p) => s + p.price, 0);
          return (
            <section key={l.id} id={l.id} className={cn("scroll-mt-24", i % 3 === 2 ? "bg-ink text-paper" : "bg-paper text-ink")} data-testid="look">
              <div className="container-wide grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20">
                {/* studio frame: crisp rectangle, cut-out model on a seamless backdrop */}
                <Reveal className={cn("lg:col-span-6", flip && "lg:order-2")}>
                  <Link href={`/product/${l.pieces[0].slug}`} className={cn("group relative block aspect-[4/5] overflow-hidden rounded-[2px]", i % 3 === 2 ? "bg-paper" : "bg-[#ECE2CA]")}>
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-[16%] bg-gradient-to-b from-transparent to-ink/[0.05]" />
                    <span aria-hidden className="absolute inset-x-[30%] bottom-[5.5%] h-6 bg-[radial-gradient(50%_50%_at_50%_50%,rgba(30,59,47,0.28),rgba(30,59,47,0))] blur-[3px]" />
                    <div className="absolute inset-x-0 bottom-[6%] top-[6%]">
                      <Image src={l.model} alt={`${l.title} — full look`} fill sizes="(min-width:1024px) 45vw, 90vw" className="object-contain object-bottom transition-transform duration-700 ease-luxe group-hover:scale-[1.02]" />
                    </div>
                    <span className="absolute left-5 top-5 font-serif text-[15px] tabular-nums text-ink/60">Look {pad(i + 1)}</span>
                  </Link>
                </Reveal>
                <div className={cn("lg:col-span-5", flip ? "lg:order-1 lg:col-start-2" : "lg:col-start-8")}>
                  <Reveal>
                    <p className={cn("eyebrow", i % 3 === 2 ? "text-paper/60" : "text-muted")}>Look {pad(i + 1)} / {pad(looks.length)}</p>
                    <h2 className="mt-4 font-serif text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.95]">{l.title}</h2>
                    <p className={cn("mt-5 max-w-md text-[15px] leading-relaxed", i % 3 === 2 ? "text-paper/75" : "text-ink/70")}>{l.note}</p>
                  </Reveal>
                  <ul className={cn("mt-8 divide-y border-y", i % 3 === 2 ? "divide-paper/15 border-paper/15" : "divide-ink/12 border-ink/12")}>
                    {l.pieces.map((p) => (
                      <li key={p.id}>
                        <Link href={`/product/${p.slug}`} className="group flex items-center gap-4 py-4" data-testid="look-piece">
                          <ProductThumb image={p.images[0] ?? null} garment={p.garment} color={p.color} name={p.name} sizes="72px" className="h-20 w-16 shrink-0 rounded-[2px]" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold">{p.name}</p>
                            <p className={cn("text-[13px]", i % 3 === 2 ? "text-paper/60" : "text-muted")}>{p.category?.name}</p>
                          </div>
                          <span className="text-[14px] tabular-nums">{formatPrice(p.price)}</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/product/${l.pieces[0].slug}`}
                      className={cn(
                        "inline-flex h-12 items-center gap-2 rounded-[2px] px-7 text-sm font-semibold transition-colors",
                        i % 3 === 2 ? "bg-paper text-ink hover:bg-cream" : "bg-ink text-paper hover:bg-ink-deep",
                      )}
                    >
                      Shop the look <ArrowRight className="h-4 w-4" />
                    </Link>
                    <span className={cn("text-[13px]", i % 3 === 2 ? "text-paper/60" : "text-muted")}>
                      {l.pieces.length} pieces · {formatPrice(total)} together
                    </span>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="container-wide">
        <Reveal className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-ink/12 pt-10 sm:flex-row sm:items-center">
          <p className="font-serif text-[clamp(1.8rem,3vw,2.6rem)] leading-tight">
            Build your <em className="serif-italic">own</em> look.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/collections" className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-ink px-7 text-sm font-semibold text-paper transition-colors hover:bg-ink-deep">
              Browse collections <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/new-in" className="inline-flex h-12 items-center rounded-[2px] border border-ink px-7 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper">
              New in
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
