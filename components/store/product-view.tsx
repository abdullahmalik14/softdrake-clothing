"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { formatPrice, site } from "@/lib/config";
import { useFlyToBag } from "@/hooks/use-fly-to-bag";
import { visibleSource } from "@/lib/fly-to-bag";
import { ProductThumb } from "@/components/store/product-thumb";
import { cn } from "@/lib/utils";

type Variant = { id: string; size: string; colorName: string; colorHex: string; stock: number };
export type ProductViewData = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string[];
  price: number;
  compareAtPrice: number | null;
  images: string[];
  garment: string;
  color: string;
  category: string | null;
  variants: Variant[];
};

export function ProductView({ p }: { p: ProductViewData }) {
  const { addWithFly, flying } = useFlyToBag();
  const colors = React.useMemo(() => {
    const map = new Map<string, string>();
    p.variants.forEach((v) => map.set(v.colorName, v.colorHex));
    return [...map.entries()].map(([name, hex]) => ({ name, hex }));
  }, [p.variants]);
  const sizeOrder = site.commerce.sizes;
  const [color, setColor] = React.useState(colors[0]?.name ?? "");
  const sizes = p.variants
    .filter((v) => v.colorName === color)
    .sort((a, b) => sizeOrder.indexOf(a.size) - sizeOrder.indexOf(b.size));
  const [size, setSize] = React.useState<string>("");
  const [qty, setQty] = React.useState(1);
  const [active, setActive] = React.useState(0);
  const [openAcc, setOpenAcc] = React.useState<string | null>("details");
  const scroller = React.useRef<HTMLDivElement>(null);
  const variant = sizes.find((v) => v.size === size);
  const hex = colors.find((c) => c.name === color)?.hex ?? p.color;

  // Gallery: real photos if any, otherwise illustrated views in the chosen colour.
  const slides = p.images.length
    ? p.images.map((src) => ({ key: src, image: src as string | null, rotate: 0 }))
    : [0, -6, 6].map((r, i) => ({ key: `art-${i}`, image: null, rotate: r }));

  function onAdd() {
    if (!variant) {
      toast.error("Please choose a size");
      return;
    }
    if (variant.stock <= 0 || flying) return;
    void addWithFly(
      {
        variantId: variant.id,
        productId: p.id,
        slug: p.slug,
        name: p.name,
        size: variant.size,
        colorName: variant.colorName,
        colorHex: variant.colorHex,
        price: p.price,
        image: p.images[0] ?? null,
        garment: p.garment,
        quantity: qty,
        maxStock: variant.stock,
      },
      visibleSource(),
    );
  }

  const onSale = p.compareAtPrice != null && p.compareAtPrice > p.price;
  const accordions = [
    { id: "details", title: "Details & care", body: p.details.length ? <ul className="list-disc space-y-1.5 pl-4">{p.details.map((d) => <li key={d}>{d}</li>)}</ul> : <p>{p.description}</p> },
    {
      id: "delivery",
      title: "Delivery & cash on delivery",
      body: (
        <p>
          Pay in cash when your parcel arrives — no card needed. Shipping is {formatPrice(site.commerce.shippingFee)}, free on orders over{" "}
          {formatPrice(site.commerce.freeShippingThreshold)}. Every order gets a tracking page.
        </p>
      ),
    },
    {
      id: "returns",
      title: "Size exchange",
      body: (
        <p>
          Wrong size? Message us within {site.commerce.returnDays} days of delivery and we will arrange an exchange. See the{" "}
          <Link href="/size-guide" className="border-b border-ink">size guide</Link> before you order.
        </p>
      ),
    },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-14">
      {/* gallery */}
      <div className="lg:col-span-7">
        {/* mobile: swipe carousel */}
        <div className="relative -mx-5 sm:-mx-10 lg:hidden">
          <div
            ref={scroller}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
            onScroll={(e) => {
              const el = e.currentTarget;
              setActive(Math.round(el.scrollLeft / el.clientWidth));
            }}
          >
            {slides.map((s, i) => (
              <div key={s.key} data-fly-source className="w-full shrink-0 snap-center" style={{ transform: s.rotate ? `rotate(${s.rotate}deg)` : undefined }}>
                <ProductThumb image={s.image} garment={p.garment} color={hex} name={p.name} className="aspect-[4/5]" sizes="100vw" priority={i === 0} artClassName="p-[16%]" />
              </div>
            ))}
          </div>
          {slides.length > 1 && (
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.key}
                  aria-label={`Image ${i + 1}`}
                  onClick={() => scroller.current?.scrollTo({ left: i * scroller.current.clientWidth, behavior: "smooth" })}
                  className={cn("h-1 rounded-[2px] bg-ink transition-all duration-500", active === i ? "w-6" : "w-1.5 opacity-30")}
                />
              ))}
            </div>
          )}
        </div>
        {/* desktop: one hero plus a compact thumb row — never a lone half-width tile */}
        <div className="hidden lg:block">
          <div data-fly-source className="group overflow-hidden rounded-[2px]">
            <ProductThumb
              image={slides[active]?.image ?? null}
              garment={p.garment}
              color={hex}
              name={p.name}
              className="aspect-[4/5]"
              sizes="58vw"
              priority
              imgClassName="transition-transform duration-[1.6s] ease-luxe group-hover:scale-[1.04]"
              artClassName="p-[16%]"
            />
          </div>
          {slides.length > 1 && (
            <div className="mt-2 grid max-w-md grid-cols-4 gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.key}
                  type="button"
                  aria-label={`View image ${i + 1}`}
                  aria-current={active === i}
                  onClick={() => setActive(i)}
                  className={cn(
                    "overflow-hidden rounded-[2px] ring-1 ring-inset transition-opacity",
                    active === i ? "ring-ink" : "ring-ink/15 opacity-70 hover:opacity-100",
                  )}
                >
                  <ProductThumb
                    image={s.image}
                    garment={p.garment}
                    color={hex}
                    name={p.name}
                    className="aspect-[4/5]"
                    sizes="10vw"
                    artClassName="p-[16%]"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* info */}
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-[104px]">
          <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted" aria-label="Breadcrumb">
            <Link href="/collections" className="hover:text-ink">Collections</Link>
            {p.category && (
              <>
                <span>/</span>
                <span>{p.category}</span>
              </>
            )}
          </nav>
          <h1 className="mt-4 font-serif text-[clamp(2.4rem,4vw,3.75rem)] leading-[0.98]">{p.name}</h1>
          <div className="mt-4 flex items-baseline gap-3 text-lg">
            <span className="font-semibold">{formatPrice(p.price)}</span>
            {onSale && <span className="text-sm text-muted line-through">{formatPrice(p.compareAtPrice!)}</span>}
            <span className="ml-auto text-[11px] uppercase tracking-[0.16em] text-muted">Cash on delivery</span>
          </div>
          <p className="mt-6 text-[15px] leading-relaxed text-ink/75">{p.description}</p>

          <div className="mt-8 border-t border-ink/10 pt-6">
            <div className="flex items-center justify-between text-[12px] font-medium uppercase tracking-[0.14em]">
              <span>Colour</span>
              <span className="normal-case tracking-normal text-muted">{color}</span>
            </div>
            <div className="mt-3 flex gap-2.5">
              {colors.map((c) => (
                <button
                  key={c.name}
                  onClick={() => {
                    setColor(c.name);
                    setSize("");
                  }}
                  aria-label={c.name}
                  className={cn("h-8 w-8 rounded-full ring-1 ring-ink/15 ring-offset-[3px] ring-offset-paper transition", color === c.name && "ring-ink")}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="mt-7">
            <div className="flex items-center justify-between text-[12px] font-medium uppercase tracking-[0.14em]">
              <span>Size</span>
              <button className="normal-case tracking-normal text-muted underline-offset-4 hover:underline" onClick={() => setOpenAcc("returns")}>
                Size exchange
              </button>
            </div>
            <div className="mt-3 grid grid-cols-6 gap-1.5">
              {sizes.map((v) => (
                <button
                  key={v.id}
                  disabled={v.stock <= 0}
                  onClick={() => {
                    setSize(v.size);
                    setQty(1);
                  }}
                  data-testid={`size-${v.size}`}
                  className={cn(
                    "h-12 rounded-[2px] border text-[13px] font-semibold transition-colors duration-300",
                    size === v.size ? "border-ink bg-ink text-paper" : "border-line bg-cream hover:border-ink",
                    v.stock <= 0 && "cursor-not-allowed border-ink/10 text-ink/30 line-through hover:border-ink/10",
                  )}
                >
                  {v.size}
                </button>
              ))}
            </div>
            <p className="mt-2 h-5 text-xs text-muted" aria-live="polite">
              {variant ? (variant.stock <= 5 ? `Only ${variant.stock} left in ${variant.size}` : "In stock — ships in 1–2 days") : "Select a size"}
            </p>
          </div>

          <div className="mt-3 flex gap-2">
            <div className="flex items-center rounded-[2px] border border-ink/30">
              <button className="flex h-14 w-11 items-center justify-center" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
              <button className="flex h-14 w-11 items-center justify-center" aria-label="Increase" onClick={() => setQty((q) => Math.min(variant?.stock ?? 10, q + 1))}>
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              onClick={onAdd}
              disabled={flying || (variant ? variant.stock <= 0 : false)}
              data-testid="add-to-cart"
              className="group relative h-14 flex-1 overflow-hidden rounded-[2px] bg-ink text-[15px] font-semibold text-paper disabled:opacity-50"
            >
              <span className="absolute inset-0 origin-left scale-x-0 bg-ink-deep transition-transform duration-700 ease-luxe group-hover:scale-x-100" />
              <span className="relative">
                {variant && variant.stock <= 0 ? "Sold out" : flying ? "Adding…" : `Add to bag — ${formatPrice(p.price * qty)}`}
              </span>
            </button>
          </div>

          <div className="mt-8 border-t border-ink/10">
            {accordions.map((a) => {
              const isOpen = openAcc === a.id;
              return (
                <div key={a.id} className="border-b border-ink/10">
                  <button
                    onClick={() => setOpenAcc(isOpen ? null : a.id)}
                    className="flex w-full items-center justify-between py-5 text-left text-[12px] font-medium uppercase tracking-[0.14em]"
                    aria-expanded={isOpen}
                  >
                    {a.title}
                    <Plus className={cn("h-4 w-4 transition-transform duration-500", isOpen && "rotate-45")} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pb-6 text-sm leading-relaxed text-ink/75">{a.body}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
