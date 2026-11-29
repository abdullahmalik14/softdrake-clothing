import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { GarmentKind } from "@/components/ui/product-rail-gallery";
import { WinterRail, type WinterRailItem } from "@/components/store/winter-rail";
import { ProductCard } from "@/components/store/product-card";
import { Reveal } from "@/components/store/reveal";
import { LineupHero, type LineupItem } from "@/components/store/lineup-hero";
import { ImageReveal } from "@/components/store/motion";
import { formatPrice, site } from "@/lib/config";
import { getCategories, getProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { toCard } from "@/lib/cards";
import { cn } from "@/lib/utils";

/** Studio cut-outs (public/hero) and the catalogue piece each one is wearing. */
const HERO_LOOKS = [
  { model: "/hero/look-01.png", slug: "arctic-quilted-puffer" },
  { model: "/hero/look-02.png", slug: "camel-wrap-overcoat" },
  { model: "/hero/look-03.png", slug: "heavyweight-pullover-hoodie" },
  { model: "/hero/look-04.png", slug: "cable-knit-sweater" },
  { model: "/hero/look-05.png", slug: "classic-crew-sweatshirt" },
  { model: "/hero/look-06.png", slug: "utility-cargo-trouser" },
];

/** Hand-picked second shots where the automatic pick would not show the category itself. */
const CATEGORY_HOVER: Record<string, string> = {
  jackets: "https://images.unsplash.com/photo-1706765779494-2705542ebe74?auto=format&fit=crop&w=1600&q=80",
  trousers: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1600&q=80",
};

export default async function HomePage() {
  const [featured, latest, all, categories, settings] = await Promise.all([
    getProducts({ featured: true, sort: "featured", take: 12 }),
    getProducts({ take: 8 }),
    getProducts(),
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

  // Hero line-up: six studio cut-outs, each wearing a real piece from the catalogue.
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  const fallback = [...featured, ...latest];
  const lineup: LineupItem[] = HERO_LOOKS.map((look, i) => {
    const p = bySlug.get(look.slug) ?? fallback[i];
    return p ? { id: `${p.id}-${i}`, slug: p.slug, name: p.name, price: formatPrice(p.price), model: look.model, category: p.category?.name ?? null } : null;
  }).filter((x): x is LineupItem => Boolean(x));

  // "Pick your layer": each card swaps to a second shot of the same category on hover.
  const hoverFor = (slug: string, image: string | null) => {
    if (CATEGORY_HOVER[slug]) return CATEGORY_HOVER[slug];
    const inCat = all.filter((p) => p.category?.slug === slug);
    const same = inCat.find((p) => image && p.images.includes(image));
    const pick = same?.images.find((u) => u !== image) ?? inCat.flatMap((p) => p.images).find((u) => u !== image);
    return pick ?? null;
  };

  const lookbook = site.brand.lookbook;
  const arrivals = latest.slice(0, 4);

  return (
    <>
      <LineupHero items={lineup} />

      {/* Pick your layer — forest band with cream editorial cards */}
      {categories.length > 0 && (
        <section className="relative bg-ink py-24 text-paper sm:py-32" data-testid="home-categories">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Reveal>
                <p className="eyebrow text-paper/60">Shop by category</p>
                <h2 className="mt-4 max-w-2xl font-serif text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.95]">
                  Pick your <em className="serif-italic">layer.</em>
                </h2>
              </Reveal>
              <Link href="/shop" className="inline-flex h-12 items-center gap-2 rounded-[2px] border border-paper px-6 text-sm font-semibold text-paper transition-colors hover:bg-paper hover:text-ink">
                Shop everything <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {categories.map((c, i) => (
                <Reveal key={c.id} delay={(i % 3) * 0.08}>
                  <Link href={`/shop?category=${c.slug}`} className="group block rounded-[2px] bg-paper p-2.5 text-ink transition-transform duration-500 ease-luxe sm:p-3">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[2px] bg-stone" data-testid="category-card-media">
                      {c.image && (
                        <Image src={c.image} alt={c.name} fill sizes="(min-width:1024px) 30vw, 46vw" className="object-cover transition-[transform,opacity] duration-500 ease-luxe group-hover:scale-[1.03]" />
                      )}
                      {(() => {
                        const hover = hoverFor(c.slug, c.image);
                        return hover ? (
                          <Image
                            src={hover}
                            alt={`${c.name} — another look`}
                            fill
                            sizes="(min-width:1024px) 30vw, 46vw"
                            className="object-cover opacity-0 transition-[transform,opacity] duration-500 ease-luxe group-hover:scale-[1.03] group-hover:opacity-100"
                            data-testid="category-hover-image"
                          />
                        ) : null;
                      })()}
                    </div>
                    <div className="flex items-center justify-between gap-2 px-2 pb-1.5 pt-3.5 sm:px-3">
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold text-ink/50">0{i + 1}</span>
                        <h3 className="truncate font-serif text-xl leading-tight sm:text-3xl">{c.name}</h3>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-paper sm:h-11 sm:w-11">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* The hanger rail, on cream */}
      <section className="relative bg-paper pt-24 sm:pt-32" data-testid="hanger-rail">
        <div className="mx-auto max-w-[1400px] px-5 text-center sm:px-10">
          <Reveal>
            <p className="eyebrow text-muted">The rail</p>
            <h2 className="mx-auto mt-4 max-w-3xl font-serif text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.95]">
              Turn a piece. Lift it. <em className="serif-italic">Look closer.</em>
            </h2>
          </Reveal>
        </div>
        <div className="relative mt-6 sm:mt-10">
          {rail.length ? (
            <div className="rail-cream">
              <WinterRail items={rail} caption="Hover a piece to turn it · click to lift it and see the back" />
            </div>
          ) : (
            <p className="pb-16 text-center text-muted">Add products in the admin panel to fill the rail.</p>
          )}
        </div>
      </section>

      {/* New arrivals — forest band with cream cards */}
      {arrivals.length > 0 && (
        <section className="bg-ink py-24 text-paper sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Reveal>
                <p className="eyebrow text-paper/60">Just landed</p>
                <h2 className="mt-4 font-serif text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.95]">
                  New <em className="serif-italic">arrivals.</em>
                </h2>
              </Reveal>
              <Link href="/shop?sort=new" className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-paper px-6 text-sm font-semibold text-ink transition-colors hover:bg-cream">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {arrivals.map((p, i) => (
                <div key={p.id} className="rounded-[2px] bg-paper p-2.5 text-ink sm:p-3">
                  <ProductCard p={toCard(p)} index={i} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* editorial */}
      <section className="mx-auto grid max-w-[1400px] items-center gap-10 px-5 py-24 sm:px-10 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <ImageReveal className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-stone lg:col-span-6">
          <Image src={site.brand.editorialImage} alt="Winter outerwear" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </ImageReveal>
        <div className="lg:col-span-6 lg:pl-6">
          <Reveal>
            <p className="eyebrow text-muted">The craft</p>
            <h2 className="mt-5 font-serif text-[clamp(2.6rem,5vw,4.75rem)] leading-[0.95]">
              Warm, but make it <em className="serif-italic">quiet.</em>
            </h2>
            <p className="mt-8 max-w-md text-[16px] leading-relaxed text-ink/75">
              Brushed-back fleece, quilted shells and dense rib knits — chosen for weight and hand-feel, finished with clean seams and considered details.
              Nothing loud. Everything warm.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-3">
              {[
                ["450", "GSM fleece"],
                ["COD", "Pay on delivery"],
                [`${site.commerce.returnDays}-day`, "Size exchange"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-[2px] border border-line bg-cream p-4">
                  <dt className="font-serif text-2xl sm:text-3xl">{v}</dt>
                  <dd className="mt-1 text-xs text-ink/60">{l}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/shop?category=jackets" className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-ink px-7 text-sm font-semibold text-paper transition-colors hover:bg-ink-deep">
                Shop outerwear <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/about" className="inline-flex h-12 items-center rounded-[2px] border border-ink px-7 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper">
                The house
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* lookbook — forest band */}
      {lookbook.length >= 3 && (
        <section className="bg-ink py-24 text-paper sm:py-32">
          <div className="mx-auto max-w-[1400px] px-5 sm:px-10">
            <Reveal className="text-center">
              <p className="eyebrow text-paper/60">Lookbook</p>
              <h2 className="mt-4 font-serif text-[clamp(2.6rem,5.4vw,5rem)] leading-[0.95]">
                Winter, <em className="serif-italic">in the city.</em>
              </h2>
            </Reveal>
            <div className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {lookbook.slice(0, 3).map((src, i) => (
                <ImageReveal key={src} delay={i * 0.1} className={cn("relative overflow-hidden rounded-[2px] bg-sage", i === 0 ? "col-span-2 aspect-[4/5] lg:col-span-1" : "aspect-[3/4]", i === 1 && "lg:mt-16")}>
                  <Image src={src} alt={`Lookbook look ${i + 1}`} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover" />
                </ImageReveal>
              ))}
            </div>
            <Reveal className="mx-auto mt-14 max-w-2xl text-center">
              <p className="font-serif text-2xl leading-snug text-paper/90 sm:text-3xl">
                “Quiet colours, honest fabrics and a fit that works from the first cold morning to the <em className="serif-italic">last.</em>”
              </p>
              <Link href="/shop" className="mt-8 inline-flex h-12 items-center gap-2 rounded-[2px] bg-paper px-7 text-sm font-semibold text-ink transition-colors hover:bg-cream">
                Shop the looks <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* values */}
      <section className="mx-auto max-w-[1400px] px-5 py-24 sm:px-10 sm:py-28">
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {[
            ["Cash on delivery", "No card needed. Pay the rider when your parcel arrives."],
            [
              settings.freeShippingThreshold > 0 ? `Free over ${formatPrice(settings.freeShippingThreshold)}` : "Nationwide shipping",
              `Flat ${formatPrice(settings.shippingFee)} otherwise, delivered across the country.`,
            ],
            [`${site.commerce.returnDays}-day exchange`, "Wrong size? Message us and we will swap it."],
            ["Live tracking", "Follow every order from packed to delivered."],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.08} className="rounded-[2px] border border-line bg-cream p-7">
              <span className="text-xs font-semibold text-ink/50">0{i + 1}</span>
              <h3 className="mt-3 font-serif text-2xl">{t}</h3>
              <p className="mt-2 text-sm text-ink/65">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
