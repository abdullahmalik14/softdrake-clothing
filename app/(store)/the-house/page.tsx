import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/store/reveal";
import { ImageReveal, SplitReveal } from "@/components/store/motion";
import { site } from "@/lib/config";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "The house", description: `${site.brand.name}: heavyweight winter clothing, cut in ${site.contact.address}.` };

const px = (id: number, w = 1600) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const us = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const MATERIALS = [
  { name: "Brushed fleece", spec: "320–400 GSM brushed fleece", text: "Dense cotton fleece, brushed on the inside for warmth that does not bulk. It softens with every wash and keeps its shape.", image: px(6311507) },
  { name: "Quilted shells", spec: "Synthetic down fill", text: "Box-quilted so the fill never drifts. A smooth lining that slides over knitwear, and a collar that keeps the wind out.", image: us("1706765779494-2705542ebe74") },
  { name: "Rib & cable knits", spec: "Wool-blend knits", text: "Knitted tight for structure, with cables and ribs deep enough to cast a shadow. Warm on its own, neat under a coat.", image: px(14642651) },
  { name: "Heavy cotton", spec: "200–240 GSM combed cotton", text: "The base layer most brands skip. Combed cotton with a dry hand and a collar that does not ripple after a season.", image: us("1521572163474-6864f9cf17ab") },
];

const VALUES = [
  { t: "Fewer, better pieces", d: "Six categories and no seasonal churn. We would rather perfect a hoodie than release twenty." },
  { t: "Clear pricing", d: "The price on the page is the price at your door. No surprise fees, and you pay the rider on delivery." },
  { t: "Fit you can trust", d: "Every size is tried on real people before it ships. If it is not right, exchange it within " + site.commerce.returnDays + " days." },
  { t: "Made to be kept", d: "Clean colours, quiet details and cloth that ages well. Clothes for years, not for one photo." },
];

const GRID = [
  { src: px(7026421), cls: "col-span-2 row-span-2 lg:col-span-2" },
  { src: us("1539533018447-63fcce2678e3"), cls: "" },
  { src: px(6626906), cls: "" },
  { src: us("1552374196-1ab2a1c593e8", 1200), cls: "" },
  { src: px(20320269), cls: "" },
];

export default function TheHousePage() {
  return (
    <div data-testid="the-house-page">
      {/* opening */}
      <section className="container-wide grid gap-10 pt-10 sm:pt-16 lg:grid-cols-12 lg:gap-16">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-ink">Home</Link>
              <span>/</span>
              <span className="text-ink">The house</span>
            </nav>
            <p className="eyebrow mt-10 text-muted">The house · {site.contact.address}</p>
            <SplitReveal text="Winter, cut quietly." className="mt-4 font-serif text-[clamp(3.2rem,7vw,7rem)] leading-[0.92]" />
          </div>
          <Reveal className="mt-10 lg:mt-0">
            <p className="max-w-md text-[17px] leading-relaxed text-ink/75">
              {site.brand.shortName} makes heavyweight winter clothes for the city: jackets, fleece, knits, tees and trousers. Fewer pieces, better cloth, and a fit you can wear for years.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/collections" className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-ink px-7 text-sm font-semibold text-paper transition-colors hover:bg-ink-deep">
                Explore collections <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/lookbook" className="inline-flex h-12 items-center rounded-[2px] border border-ink px-7 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper">
                See the lookbook
              </Link>
            </div>
          </Reveal>
        </div>
        <ImageReveal className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-stone lg:col-span-7 lg:aspect-[7/6]">
          <Image src={site.brand.heroImage} alt="Winter layers on a snowfield" fill priority sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
        </ImageReveal>
      </section>

      {/* story */}
      <section className="container-wide grid gap-10 py-24 sm:py-32 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow text-muted">01 — Our story</p>
          <h2 className="mt-4 font-serif text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.98]">
            Started with one <em className="serif-italic">good</em> hoodie.
          </h2>
        </Reveal>
        <Reveal delay={0.08} className="grid gap-8 text-[16px] leading-relaxed text-ink/75 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          <p>
            We could not find winter clothes that felt properly made and were still easy to buy at home. Imported pieces cost a fortune; local ones were thin, loud or cut for nobody in particular. So we made our own, starting with a single heavyweight hoodie.
          </p>
          <p>
            That hoodie became a small, focused wardrobe. Every piece is designed around weight, fit and a quiet palette of sand, chalk, camel, charcoal and black. And every order is still cash on delivery: we call, we pack, you pay the rider at your door.
          </p>
        </Reveal>
      </section>

      {/* numbers band */}
      <section className="bg-ink text-paper">
        <div className="container-wide grid grid-cols-2 gap-y-10 py-16 sm:py-20 lg:grid-cols-4">
          {[
            ["400", "GSM brushed fleece, our heaviest"],
            ["6", "categories, no seasonal churn"],
            [String(site.commerce.returnDays), "day size exchange"],
            ["COD", "cash on delivery, nationwide"],
          ].map(([n, l], i) => (
            <Reveal key={l} delay={i * 0.06} className={cn("pr-6", i > 0 && "lg:border-l lg:border-paper/15 lg:pl-10")}>
              <p className="font-serif text-[clamp(3rem,5vw,4.6rem)] leading-none">{n}</p>
              <p className="mt-3 max-w-[14rem] text-[14px] text-paper/70">{l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* craft & materials */}
      <section className="container-wide py-24 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <p className="eyebrow text-muted">02 — Craft &amp; materials</p>
            <h2 className="mt-4 max-w-2xl font-serif text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.98]">
              Cloth first. <em className="serif-italic">Then</em> the cut.
            </h2>
          </Reveal>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted">Four cloths make up almost everything we sell. Each is chosen for weight and hand-feel before a single sketch.</p>
        </div>
        <div className="mt-14 grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {MATERIALS.map((m, i) => (
            <Reveal key={m.name} delay={i * 0.06}>
              <div className="group relative aspect-[3/4] overflow-hidden rounded-[2px] bg-stone">
                <Image src={m.image} alt={m.name} fill sizes="(min-width:1024px) 24vw, (min-width:640px) 48vw, 100vw" className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.03]" />
              </div>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{m.spec}</p>
              <h3 className="mt-2 font-serif text-[28px] leading-tight">{m.name}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{m.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* heritage */}
      <section className="bg-ink text-paper">
        <div className="container-wide grid items-center gap-12 py-24 sm:py-32 lg:grid-cols-12 lg:gap-16">
          <ImageReveal className="relative aspect-[4/5] overflow-hidden rounded-[2px] bg-sage lg:col-span-6">
            <Image src={us("1617114919297-3c8ddb01f599")} alt="A jacket from the winter collection" fill sizes="(min-width:1024px) 48vw, 100vw" className="object-cover" />
          </ImageReveal>
          <Reveal className="lg:col-span-5 lg:col-start-8">
            <p className="eyebrow text-paper/60">03 — Made in Karachi</p>
            <h2 className="mt-4 font-serif text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.98]">
              A Karachi house, cutting for <em className="serif-italic">cold</em> cities.
            </h2>
            <div className="mt-6 space-y-5 text-[16px] leading-relaxed text-paper/75">
              <p>
                Pakistan has one of the world’s great textile traditions, from cotton fields in Punjab and Sindh to the cutting rooms of Karachi. We build on it: local cloth where it is the best, careful sourcing where it is not, and finishing done close to home.
              </p>
              <p>
                Designed for Lahore and Islamabad winters, Murree weekends and northern road trips, then shipped to your door anywhere in the country.
              </p>
            </div>
            <p className="mt-8 text-[13px] font-semibold uppercase tracking-[0.16em] text-paper/60">{site.contact.address} · {site.contact.hours}</p>
          </Reveal>
        </div>
      </section>

      {/* values */}
      <section className="container-wide py-24 sm:py-32">
        <Reveal>
          <p className="eyebrow text-muted">04 — What we stand for</p>
          <h2 className="mt-4 max-w-3xl font-serif text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.98]">
            Four rules we <em className="serif-italic">don’t</em> bend.
          </h2>
        </Reveal>
        <div className="mt-14 grid border-t border-ink/12 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <Reveal key={v.t} delay={i * 0.06} className={cn("border-b border-ink/12 py-8 sm:pr-8 lg:border-b-0 lg:py-10", i > 0 && "lg:border-l lg:pl-8")}>
              <span className="font-serif text-[15px] tabular-nums text-ink/50">0{i + 1}</span>
              <h3 className="mt-4 font-serif text-[26px] leading-tight">{v.t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/70">{v.d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* editorial grid */}
      <section className="container-wide">
        <div className="grid auto-rows-[38vw] grid-cols-2 gap-3 sm:auto-rows-[26vw] sm:gap-4 lg:auto-rows-[min(19vw,340px)] lg:grid-cols-4">
          {GRID.map((g, i) => (
            <ImageReveal key={g.src} delay={i * 0.06} className={cn("relative overflow-hidden rounded-[2px] bg-stone", g.cls)}>
              <Image src={g.src} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
            </ImageReveal>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-wide pt-24 sm:pt-32">
        <Reveal className="grid items-end gap-8 border-t border-ink/12 pt-12 lg:grid-cols-12">
          <h2 className="font-serif text-[clamp(2.6rem,6vw,5.6rem)] leading-[0.95] lg:col-span-8">
            Find your <em className="serif-italic">layer.</em>
          </h2>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-self-end">
            <Link href="/collections" className="inline-flex h-12 items-center gap-2 rounded-[2px] bg-ink px-7 text-sm font-semibold text-paper transition-colors hover:bg-ink-deep" data-testid="house-cta">
              Shop the collections <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/new-in" className="inline-flex h-12 items-center rounded-[2px] border border-ink px-7 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper">
              New in
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
