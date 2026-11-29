"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductThumb } from "@/components/store/product-thumb";
import { cn } from "@/lib/utils";

export type LineupItem = {
  id: string;
  slug: string;
  name: string;
  price: string;
  image: string | null;
  garment: string;
  color: string;
  word: string;
  category: string | null;
};

const EASE = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

/** Card geometry from the viewport: one centred portrait card with neighbours peeking either side. */
function useGeometry() {
  const [g, setG] = React.useState({ w: 340, gap: 56, mobile: false, vh: 900 });
  React.useEffect(() => {
    const read = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = vw < 768;
      const w = mobile ? Math.min(vw * 0.7, (vh - 64 - 280) * 0.75) : Math.min(vw * 0.25, vh * 0.46, 400);
      setG({ w: Math.round(w), gap: Math.round(mobile ? vw * 0.05 : Math.min(vw * 0.045, 72)), mobile, vh });
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return g;
}

function Card({ item, index, active, w, gap }: { item: LineupItem; index: number; active: MotionValue<number>; w: number; gap: number }) {
  const dist = useTransform(active, (a) => Math.abs(a - index));
  const scale = useTransform(dist, (d) => 1 - Math.min(d, 1) * 0.18);
  const opacity = useTransform(dist, (d) => 1 - Math.min(d, 1.4) * 0.25);
  const filter = useTransform(dist, (d) => `blur(${(Math.min(d, 1.25) * 8).toFixed(2)}px)`);
  const zIndex = useTransform(dist, (d) => 20 - Math.round(d * 2));
  return (
    <motion.div
      className="absolute top-0 will-change-transform"
      style={{ left: index * (w + gap) - w / 2, width: w, scale, opacity, filter, zIndex }}
      data-testid="lineup-card"
    >
      <Link href={`/product/${item.slug}`} className="group block" tabIndex={-1} aria-label={item.name}>
        <div className="relative rounded-t-full rounded-b-[2rem] border border-ink/25 p-2">
          <ProductThumb
            image={item.image}
            garment={item.garment}
            color={item.color}
            name={item.name}
            sizes="(min-width:768px) 400px, 64vw"
            priority={index < 2}
            className="aspect-[3/4] rounded-t-full rounded-b-[1.6rem]"
            imgClassName="transition-transform duration-[1.4s] ease-luxe group-hover:scale-[1.04]"
          />
        </div>
      </Link>
    </motion.div>
  );
}

export function LineupHero({ items }: { items: LineupItem[] }) {
  const track = React.useRef<HTMLElement>(null);
  const { w, gap, mobile, vh } = useGeometry();
  const cardH = Math.round(((w - 16) * 4) / 3 + 16);
  // Mobile: centre the card between the title (≈96px) and the controls block (≈160px).
  const cardTop = mobile ? Math.max(88, Math.round(96 + (vh - 64 - 96 - 160 - cardH) / 2)) : null;
  const n = items.length;
  const [headerH, setHeaderH] = React.useState(64);
  React.useEffect(() => {
    const read = () => setHeaderH(window.innerWidth >= 1024 ? 72 : 64);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  // Progress runs while the viewport is pinned under the sticky header.
  const { scrollYProgress } = useScroll({ target: track, offset: [`start ${headerH}px`, "end end"] });
  // Linear 1:1 scrub: progress 0 → first piece centred, 1 → last piece centred.
  const active = useTransform(scrollYProgress, [0, 1], [0, Math.max(n - 1, 0)]);
  const x = useTransform(active, (a) => -a * (w + gap));
  const introOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.1], [0, -24]);
  const [idx, setIdx] = React.useState(0);
  const [end, setEnd] = React.useState(false);
  useMotionValueEvent(active, "change", (a) => setIdx(Math.min(n - 1, Math.max(0, Math.round(a)))));
  useMotionValueEvent(scrollYProgress, "change", (p) => setEnd(p > 0.985));

  const jump = (k: number) => {
    const el = track.current;
    if (!el || n < 2) return;
    const target = Math.min(n - 1, Math.max(0, k));
    const top = el.getBoundingClientRect().top + window.scrollY - headerH;
    const range = el.offsetHeight - (window.innerHeight - headerH);
    window.scrollTo({ top: top + (target / (n - 1)) * range, behavior: "smooth" });
  };

  if (!n) return null;
  const current = items[idx];

  return (
    <section
      ref={track}
      className="relative bg-paper"
      style={{ height: `${mobile ? Math.max(260, n * 60) : Math.max(300, n * 100)}vh` }}
      aria-label="Winter line-up"
      data-testid="lineup-hero"
    >
      <div className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden bg-paper lg:top-[72px] lg:h-[calc(100svh-72px)]">
        {/* watermark */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current.word}
              initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
              transition={{ duration: 0.6, ease: EASE }}
              className="select-none whitespace-nowrap font-serif font-semibold uppercase leading-none tracking-[-0.04em] text-ink/[0.09] text-[clamp(4.5rem,21vw,22rem)]"
              data-testid="lineup-watermark"
            >
              {current.word}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* cards row */}
        <div className="absolute inset-x-0" style={cardTop !== null ? { top: cardTop } : { top: "48%", transform: `translateY(-${Math.round(cardH / 2)}px)` }}>
          <motion.div className="relative left-1/2" style={{ x }}>
            {items.map((it, i) => (
              <Card key={it.id} item={it} index={i} active={active} w={w} gap={gap} />
            ))}
          </motion.div>
        </div>

        {/* intro title */}
        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className={cn(
            "pointer-events-none absolute z-30",
            mobile ? "inset-x-5 top-6 text-center" : "left-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] top-1/2 max-w-[min(30vw,420px)] -translate-y-1/2",
          )}
        >
          <p className="eyebrow text-muted">Winter {new Date().getFullYear()}</p>
          <h1 className={cn("mt-3 font-serif leading-[0.95] text-ink", mobile ? "text-[40px]" : "text-[clamp(3rem,5.2vw,5.5rem)]")}>
            {n === 6 ? "Six" : String(n)} layers for <em className="serif-italic">cold</em> days.
          </h1>
          {!mobile && (
            <>
              <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-ink/70">The winter line-up. Scroll to explore each piece, or open for a closer look.</p>
              <div className="mt-8 flex items-center gap-3 text-[13px] font-medium text-ink/70">
                <span className="relative h-9 w-[22px] rounded-full border border-ink/40">
                  <motion.span className="absolute left-1/2 top-1.5 h-2 w-[3px] -translate-x-1/2 rounded-full bg-ink" animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} />
                </span>
                Scroll to explore
              </div>
            </>
          )}
        </motion.div>

        {/* top-right label */}
        <div className={cn("absolute z-30 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/60", mobile ? "hidden" : "right-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] top-8")}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={String(end)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35 }} className="block">
              {end ? "All pieces available below ↓" : "Winter line-up · Scroll to explore"}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* bottom bar */}
        <div className="absolute inset-x-0 bottom-0 z-30">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-5 pb-12 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:px-10">
            <div className="min-w-0">
              <div className="flex items-end gap-4 sm:block">
              <p className="shrink-0 font-serif text-[15px] tabular-nums text-ink/70" data-testid="lineup-counter">
                <span className="text-[26px] text-ink sm:text-[32px]">{pad(idx + 1)}</span> / {pad(n)}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={current.id} className="min-w-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  <p className="mt-1 truncate text-[14px] font-semibold text-ink sm:text-[15px]">{current.name}</p>
                  <p className="text-[13px] text-ink/65">{current.price}{current.category ? ` · ${current.category}` : ""}</p>
                </motion.div>
              </AnimatePresence>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => jump(idx - 1)}
                disabled={idx === 0}
                aria-label="Previous piece"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ink text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
                data-testid="lineup-prev"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => jump(idx + 1)}
                disabled={idx === n - 1}
                aria-label="Next piece"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-ink text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
                data-testid="lineup-next"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <Link
                href={`/product/${current.slug}`}
                className="group ml-auto inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 sm:ml-1 text-[14px] font-semibold text-paper transition-colors hover:bg-ink-deep sm:px-6"
                data-testid="lineup-open"
              >
                Open the look
                <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
