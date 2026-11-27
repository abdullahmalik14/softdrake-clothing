import Link from "next/link";
import { ArrowRight, Banknote, RotateCcw, Truck } from "lucide-react";
import type { GarmentKind } from "@/components/ui/product-rail-gallery";
import { WinterRail, type WinterRailItem } from "@/components/store/winter-rail";
import { ProductCard } from "@/components/store/product-card";
import { Reveal } from "@/components/store/reveal";
import { GarmentArt } from "@/components/store/garment-art";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice, site } from "@/lib/config";
import { getCategories, getProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { toCard } from "@/lib/cards";

const CATEGORY_ART: Record<string, { garment: string; color: string }> = {
  jackets: { garment: "puffer", color: "#2d3a2e" },
  uppers: { garment: "hoodie", color: "#6b5a4a" },
  sweatshirts: { garment: "sweatshirt", color: "#8d8577" },
  knitwear: { garment: "knit", color: "#a8794c" },
  "t-shirts": { garment: "tshirt", color: "#e6e1d6" },
  trousers: { garment: "trousers", color: "#3b3a36" },
};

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
    description: p.description.length > 140 ? `${p.description.slice(0, 137)}…` : p.description,
    kind: kindFor(p.garment, p.name) ?? "tee",
    color: p.color,
    image: p.images[0] || undefined,
    tag: formatPrice(p.price),
    details: [
      formatPrice(p.price),
      ...(p.category ? [p.category.name] : []),
      `${new Set(p.variants.map((v) => v.colorName)).size} colours`,
      ...p.details.slice(0, 2),
    ],
    href: `/product/${p.slug}`,
  }));

  return (
    <>
      {/* HERO — the hanger rail */}
      <section className="relative -mt-16 overflow-hidden bg-ink pt-28 text-paper sm:-mt-20 sm:pt-36 grain">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(176,141,87,0.28),transparent_70%)]" />
        <div className="relative mx-auto max-w-7xl px-5 text-center sm:px-8">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.5em] text-[color:var(--color-accent)]">Winter collection {new Date().getFullYear()}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-5 font-serif text-6xl font-medium leading-[0.95] sm:text-8xl">
              {site.brand.heroTitle.split(" ").slice(0, -1).join(" ")} <em className="text-[color:var(--color-accent)]">{site.brand.heroTitle.split(" ").slice(-1)}</em>
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-5 max-w-xl text-sm text-paper/70 sm:text-base">{site.brand.heroSubtitle}</p>
          </Reveal>
        </div>
        <div className="relative mt-14 sm:mt-16" data-testid="hanger-rail">
          {rail.length ? (
            <div className="rail-dark">
              <WinterRail items={rail} caption="Hover a piece to turn it · click to lift it and see the back" />
            </div>
          ) : (
            <p className="pb-16 text-center text-paper/60">Add products in the admin panel to fill the rail.</p>
          )}
        </div>
      </section>

      {/* marquee */}
      <div className="overflow-hidden border-b border-ink/10 bg-paper py-4">
        <div className="animate-marquee flex w-max gap-12 whitespace-nowrap font-serif text-2xl italic text-ink/70">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-12">
              {["Jackets", "Hoodies", "Sweatshirts", "Knitwear", "Tees", "Trousers", "Cash on delivery", "Made for winter"].map((w) => (
                <span key={w} className="flex items-center gap-12">
                  {w} <span className="text-[color:var(--color-accent)]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <Reveal className="flex items-end justify-between gap-6">
            <h2 className="font-serif text-4xl sm:text-5xl">Shop by category</h2>
            <Link href="/shop" className="hidden text-sm font-medium underline-offset-4 hover:underline sm:block">
              View all
            </Link>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((c, i) => {
              const art = CATEGORY_ART[c.slug] ?? { garment: "sweatshirt", color: "#6b6357" };
              return (
                <Reveal key={c.id} delay={i * 0.05}>
                  <Link href={`/shop?category=${c.slug}`} className="group block overflow-hidden rounded-2xl bg-[#e9e4d9] p-5 transition-colors duration-500 hover:bg-ink hover:text-paper">
                    <div className="aspect-square p-4 transition-transform duration-700 group-hover:-translate-y-1 group-hover:rotate-3">
                      <GarmentArt type={art.garment} color={art.color} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm font-medium">
                      {c.name}
                      <ArrowRight className="h-4 w-4 -translate-x-2 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* new arrivals */}
      {latest.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[color:var(--color-accent)]">Just in</p>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">New arrivals</h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {latest.map((p, i) => (
              <ProductCard key={p.id} p={toCard(p)} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* editorial */}
      <section className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative grid overflow-hidden rounded-[2rem] bg-ink text-paper md:grid-cols-2 grain">
          <div className="relative flex flex-col justify-center gap-6 p-10 sm:p-16">
            <Reveal>
              <h2 className="font-serif text-5xl leading-[1.02] sm:text-6xl">
                Layer up. <em className="text-[color:var(--color-accent)]">Stand out.</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="max-w-md text-paper/70">
                Heavyweight fleece, brushed cotton and quilted shells — cut clean and built for cold mornings. Order today, pay when it reaches your door.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <Link href="/shop?category=jackets" className={buttonVariants({ variant: "accent", size: "lg" })}>
                Shop jackets
              </Link>
            </Reveal>
          </div>
          <div className="relative flex min-h-80 items-end justify-center gap-4 bg-[radial-gradient(circle_at_50%_30%,rgba(176,141,87,0.35),transparent_60%)] p-10">
            <div className="h-64 w-44 -rotate-6 transition-transform duration-700 hover:rotate-0">
              <GarmentArt type="puffer" color="#1f2a24" />
            </div>
            <div className="h-72 w-48 rotate-3 transition-transform duration-700 hover:rotate-0">
              <GarmentArt type="hoodie" color="#b08d57" />
            </div>
          </div>
        </div>
      </section>

      {/* perks */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-20 sm:px-8 md:grid-cols-3">
        {[
          { icon: Banknote, title: "Cash on delivery", text: "No card needed. Pay the rider when your parcel arrives." },
          {
            icon: Truck,
            title: settings.freeShippingThreshold > 0 ? `Free shipping over ${formatPrice(settings.freeShippingThreshold)}` : "Fast nationwide shipping",
            text: `Flat ${formatPrice(settings.shippingFee)} otherwise. Live tracking for every order.`,
          },
          { icon: RotateCcw, title: `${site.commerce.returnDays}-day returns`, text: "Wrong size? Message us and we will sort it out." },
        ].map((perk, i) => (
          <Reveal key={perk.title} delay={i * 0.08}>
            <div className="flex h-full gap-4 rounded-2xl border border-ink/10 p-6">
              <perk.icon className="h-6 w-6 shrink-0 text-[color:var(--color-accent)]" />
              <div>
                <h3 className="font-medium">{perk.title}</h3>
                <p className="mt-1 text-sm text-muted">{perk.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </section>
    </>
  );
}
