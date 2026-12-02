import { getCategories, getProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { formatPrice, site } from "@/lib/config";
import { HOME_PIECES, type HomePiece } from "@/lib/home-pieces";
import { SmoothScroll } from "@/components/home/smooth-scroll";
import { HomeNav } from "@/components/home/home-nav";
import { RailHero } from "@/components/home/rail-hero";
import { TryOn } from "@/components/home/try-on";
import { FirstLight } from "@/components/home/first-light";
import { MaskZoom } from "@/components/home/mask-zoom";
import { OrdinaryDays } from "@/components/home/ordinary-days";
import { WholeRail } from "@/components/home/whole-rail";
import { HomeFooter } from "@/components/home/home-footer";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL"];

export default async function HomePage() {
  const [products, categories, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  const pieces: HomePiece[] = HOME_PIECES.flatMap((cfg) => {
    const p = bySlug.get(cfg.slug);
    if (!p) return [];
    const inColour = p.variants.filter((v) => v.colorName === cfg.colour);
    const variants = inColour.length ? inColour : p.variants;
    const sizes = [...variants]
      .sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size))
      .map((v) => ({ size: v.size, variantId: v.id, stock: v.stock }));
    return [
      {
        index: 0,
        slug: p.slug,
        productId: p.id,
        name: p.name,
        short: cfg.short,
        colour: variants[0]?.colorName ?? cfg.colour,
        colourHex: variants[0]?.colorHex ?? "#1e3b2f",
        price: p.price,
        priceLabel: formatPrice(p.price),
        category: p.category?.name ?? "",
        description: p.description,
        details: p.details,
        garment: p.garment,
        front: `/home/rail-${cfg.file}-front.webp`,
        back: `/home/rail-${cfg.file}-back.webp`,
        model: `/home/model-${cfg.file}.webp`,
        hf: cfg.hf,
        sizes,
        href: `/product/${p.slug}`,
      },
    ];
  }).map((p, i) => ({ ...p, index: i }));

  const shipping =
    settings.freeShippingThreshold > 0 ? `Free shipping over ${formatPrice(settings.freeShippingThreshold)}` : "Shipping across Pakistan";
  const find = (slug: string) => pieces.find((p) => p.slug === slug);

  return (
    <>
      <SmoothScroll />
      <HomeNav />
      <RailHero pieces={pieces} shippingNote={`${shipping} · ${site.commerce.returnDays}-day exchange`} />
      <TryOn pieces={pieces} />
      <FirstLight piece={find("camel-wrap-overcoat")} />
      <MaskZoom piece={find("midnight-bomber-jacket")} />
      <OrdinaryDays pieces={pieces} />
      <WholeRail pieces={pieces} />
      <HomeFooter categories={categories.map((c) => ({ name: c.name, slug: c.slug }))} />
    </>
  );
}
