import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { GarmentKind } from "@/components/ui/product-rail-gallery";
import { WinterRail, type WinterRailItem } from "@/components/store/winter-rail";
import { ProductCard } from "@/components/store/product-card";
import { Reveal } from "@/components/store/reveal";
import { HomeHero } from "@/components/store/home-hero";
import { ImageReveal, SplitReveal } from "@/components/store/motion";
import { formatPrice, site } from "@/lib/config";
import { getCategories, getProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { toCard } from "@/lib/cards";

export default async function HomePage() {
  const [featured, latest, categories, settings] = await Promise.all([
    getProducts({ featured: true, sort: "featured", take: 12 }),
    getProducts({ take: 8 }),
    getCategories(),
    getSettings(),
  ]);

  // Map our garment types onto the rail's built-in illustrations.
  // Trousers have no rail illustration, so they only appear when they have a photo.
  const kindFor = (garment: string, name: string): GarmentKind | null => {
    if (/parka|coat|overcoat/i.test(name)) return "coat";
    switch (garment) {
      case "puffer":
      case "jacket":
        return /hoodie/i.test(name) ? "hoodie" : "jacket";
      case "hoodie":
        return "hoodie";
      case "sweatshirt":
      case "knit":
        return "knit";
      case "tshirt":
        return "tee";
      default:
        return null;
    }
  };
  const railSource = (featured.length >= 4 ? featured : [...featured, ...latest.filter((p) => !featured.some((f) => f.id === p.id))]).filter(
    (p) => p.images[0] || kindFor(p.garment, p.name),
  );
  const rail: WinterRailItem[] = railSource.slice(0, 10).map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description.length > 110 ? `${p.description.slice(0, 107)}…` : p.description,
    kind: kindFor(p.garment, p.name) ?? "tee",
    color: p.color,
    // Rail shows drawn garments (our photos have backgrounds and read as posters on the hanger).
    tag: formatPrice(p.price),
    details: [
      formatPrice(p.price),
      ...(p.category ? [p.category.name] : []),
      `${new Set(p.variants.map((v) => v.colorName)).size} colours`,
      ...p.details.slice(0, 2),
    ],
    href: `/product/${p.slug}`,
  }));

  const year = new Date().getFullYear();
  const lookbook = site.brand.lookbook;

  return (
    <>
      <HomeHero image={site.brand.heroImage} title={site.brand.heroTitle} subtitle={site.brand.heroSubtitle} eyebrow={`Winter ${year} — The cold edit`} />

      {/* categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-10 sm:pt-32" data-testid="home-categories">
          <div className="flex items-end justify-between gap-6">
            <div>
              <Reveal><p className="eyebrow text-muted">Shop by category</p></Reveal>
              <SplitReveal as="h2" text="Layers for every kind of cold." className="mt-4 max-w-2xl font-serif text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.98]" />
            </div>
            <Link href="/shop" className="hidden shrink-0 border-b border-ink pb-1 text-[12px] font-medium uppercase tracking-[0.16em] sm:block">
              Shop all
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
            {categories.map((c, i) => (
              <Reveal key={c.id} delay={(i % 3) * 0.08}>
                <Link href={`/shop?category=${c.slug}`} className="group relative block aspect-[4/5] overflow-hidden bg-stone">
                  {c.image && (
                    <Image src={c.image} alt={c.name} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-[1.6s] ease-luxe group-hover:scale-[1.06]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between text-paper sm:inset-x-6 sm:bottom-6">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-paper/70">0{i + 1}</span>
                      <h3 className="font-serif text-2xl leading-none sm:text-4xl">{c.name}</h3>
                    </div>
                    <span className="hidden h-11 w-11 items-center justify-center rounded-full border border-paper/40 transition-all duration-500 group-hover:bg-paper group-hover:text-ink sm:flex">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* the rail */}
      <section className="relative mt-24 overflow-hidden bg-ink pt-20 text-paper sm:mt-32 sm:pt-28" data-testid="hanger-rail">
        <div className="mx-auto max-w-[1400px] px-5 text-center sm:px-10">
          <Reveal><p className="eyebrow text-paper/50">The rail</p></Reveal>
          <SplitReveal as="h2" text="Turn a piece. Lift it. Look closer." className="mx-auto mt-4 max-w-3xl font-serif text-[clamp(2.2rem,5vw,4.5rem)] leading-[0.98]" />
        </div>
        <div className="relative mt-6 sm:mt-10">
          {rail.length ? (
            <div className="rail-dark">
              <WinterRail items={rail} caption="Hover a piece to turn it · click to lift it and see the back" />
            </div>
          ) : (
            <p className="pb-16 text-center text-paper/60">Add products in the admin panel to fill the rail.</p>
          )}
        </div>
      </section>

      {/* new arrivals */}
      {latest.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-5 pt-24 sm:px-10 sm:pt-32">
          <div className="flex items-end justify-between gap-6">
            <div>
              <Reveal><p className="eyebrow text-muted">Just landed</p></Reveal>
              <SplitReveal as="h2" text="New arrivals" className="mt-4 font-serif text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.98]" />
            </div>
            <Link href="/shop?sort=new" className="shrink-0 border-b border-ink pb-1 text-[12px] font-medium uppercase tracking-[0.16em]">
              View all
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-x-2 gap-y-10 sm:gap-x-3 lg:grid-cols-4">
            {latest.map((p, i) => (
              <ProductCard key={p.id} p={toCard(p)} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* editorial */}
      <section className="mx-auto mt-24 grid max-w-[1400px] items-center gap-10 px-5 sm:mt-32 sm:px-10 lg:grid-cols-12 lg:gap-16">
        <ImageReveal className="relative aspect-[4/5] overflow-hidden bg-stone lg:col-span-7 lg:aspect-[6/7]">
          <Image src={site.brand.editorialImage} alt="Winter outerwear" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
        </ImageReveal>
        <div className="lg:col-span-5">
          <Reveal><p className="eyebrow text-muted">The craft</p></Reveal>
          <SplitReveal as="h2" text="Made heavy. Cut clean. Worn for years." className="mt-5 font-serif text-[clamp(2.4rem,4.6vw,4.25rem)] leading-[0.98]" />
          <Reveal delay={0.15}>
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink/70">
              Brushed-back fleece, quilted shells and dense rib knits — chosen for weight and hand-feel, finished with clean seams and
              considered details. Nothing loud. Everything warm.
            </p>
          </Reveal>
          <Reveal delay={0.25}>
            <dl className="mt-10 grid max-w-md grid-cols-3 border-t border-ink/15 pt-6">
              {[
                ["450", "GSM fleece"],
                ["COD", "Pay on delivery"],
                [`${site.commerce.returnDays}-day`, "Size exchange"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="font-serif text-3xl">{v}</dt>
                  <dd className="mt-1 text-xs text-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.3}>
            <Link href="/shop?category=jackets" className="group mt-10 inline-flex h-14 items-center gap-3 bg-ink px-8 text-[12px] font-medium uppercase tracking-[0.18em] text-paper">
              Shop outerwear <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* lookbook */}
      {lookbook.length >= 3 && (
        <section className="mx-auto mt-24 max-w-[1400px] px-5 sm:mt-32 sm:px-10">
          <div className="text-center">
            <Reveal><p className="eyebrow text-muted">Lookbook</p></Reveal>
            <SplitReveal as="h2" text="Winter, in the city." className="mt-4 font-serif text-[clamp(2.4rem,5vw,4.5rem)] leading-[0.98] italic" />
          </div>
          <div className="mt-12 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-12">
            <ImageReveal className="relative col-span-2 aspect-[4/5] overflow-hidden bg-stone lg:col-span-5 lg:row-span-2 lg:aspect-auto">
              <Image src={lookbook[0]} alt="Lookbook look 1" fill sizes="(min-width:1024px) 42vw, 100vw" className="object-cover" />
            </ImageReveal>
            <ImageReveal delay={0.1} className="relative aspect-[3/4] overflow-hidden bg-stone lg:col-span-4">
              <Image src={lookbook[1]} alt="Lookbook look 2" fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover" />
            </ImageReveal>
            <ImageReveal delay={0.2} className="relative aspect-[3/4] overflow-hidden bg-stone lg:col-span-3 lg:mt-24">
              <Image src={lookbook[2]} alt="Lookbook look 3" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
            </ImageReveal>
            <div className="col-span-2 flex flex-col justify-end pt-6 lg:col-span-7 lg:pl-10">
              <Reveal>
                <p className="max-w-lg font-serif text-2xl leading-snug text-ink/80 sm:text-3xl">
                  “Quiet colours, honest fabrics and a fit that works from the first cold morning to the last.”
                </p>
                <Link href="/shop" className="mt-8 inline-block border-b border-ink pb-1 text-[12px] font-medium uppercase tracking-[0.16em]">
                  Shop the looks
                </Link>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* values */}
      <section className="mx-auto mt-24 max-w-[1400px] px-5 sm:mt-32 sm:px-10">
        <div className="grid border-t border-ink/15 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Cash on delivery", "No card needed. Pay the rider when your parcel arrives."],
            [
              settings.freeShippingThreshold > 0 ? `Free over ${formatPrice(settings.freeShippingThreshold)}` : "Nationwide shipping",
              `Flat ${formatPrice(settings.shippingFee)} otherwise, delivered across the country.`,
            ],
            [`${site.commerce.returnDays}-day exchange`, "Wrong size? Message us and we will swap it."],
            ["Live tracking", "Follow every order from packed to delivered."],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.08} className="border-b border-ink/15 py-8 sm:pr-8 lg:border-b-0">
              <span className="text-xs text-muted">0{i + 1}</span>
              <h3 className="mt-3 font-serif text-2xl">{t}</h3>
              <p className="mt-2 max-w-xs text-sm text-muted">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
