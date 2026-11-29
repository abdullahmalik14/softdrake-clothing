"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type LineupItem = {
  id: string;
  slug: string;
  name: string;
  price: string;
  /** Transparent full-body cut-out (PNG with alpha). */
  model: string;
  category: string | null;
};

const pad = (n: number) => String(n).padStart(2, "0");
/** Cut-outs are roughly 1 : 3 (width : height). */
const MODEL_RATIO = 0.36;

type Geometry = { h: number; step: number; floor: number; mobile: boolean };

function useGeometry(): Geometry {
  const [g, setG] = React.useState<Geometry>({ h: 640, step: 380, floor: 132, mobile: false });
  React.useEffect(() => {
    const read = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = vw < 768;
      const header = vw >= 1024 ? 72 : 64;
      // 36px announcement bar sits above the header at the top of the page
      const avail = vh - header - 36;
      if (mobile) {
        const floor = 150;
        const h = Math.round(Math.max(320, Math.min(avail - floor - 120, vw * 1.55)));
        setG({ h, step: Math.round(Math.max(h * MODEL_RATIO * 1.12, vw * 0.5)), floor, mobile });
      } else {
        const floor = Math.round(Math.max(118, avail * 0.15));
        // tall and commanding: ~76vh, but always clear of the header and bottom bar
        const h = Math.round(Math.min(vh * 0.76, avail - floor - 24));
        setG({ h, step: Math.round(Math.min(Math.max(h * 0.58, vw * 0.21), 460)), floor, mobile });
      }
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return g;
}

function Model({ item, index, active, h, step }: { item: LineupItem; index: number; active: MotionValue<number>; h: number; step: number }) {
  const w = Math.round(h * MODEL_RATIO * 1.15);
  const dist = useTransform(active, (a) => Math.abs(a - index));
  const scale = useTransform(dist, (d) => 1 - Math.min(d, 1) * 0.18);
  const opacity = useTransform(dist, (d) => 1 - Math.min(d, 1.4) * 0.25);
  const filter = useTransform(dist, (d) => `blur(${(Math.min(d, 1.25) * 8).toFixed(2)}px)`);
  const zIndex = useTransform(dist, (d) => 20 - Math.round(d * 2));
  const shadowOpacity = useTransform(dist, (d) => 1 - Math.min(d, 1.5) * 0.4);
  return (
    <motion.div
      className="absolute bottom-0 will-change-transform"
      style={{ left: index * step - w / 2, width: w, height: h, scale, opacity, filter, zIndex, transformOrigin: "50% 100%" }}
      data-testid="lineup-card"
    >
      {/* soft contact shadow under the feet */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: -Math.round(h * 0.018),
          width: w * 0.78,
          height: Math.max(14, Math.round(h * 0.045)),
          opacity: shadowOpacity,
          background: "radial-gradient(50% 50% at 50% 50%, rgba(30,59,47,0.30) 0%, rgba(30,59,47,0.12) 45%, rgba(30,59,47,0) 100%)",
          filter: "blur(3px)",
        }}
      />
      <Link href={`/product/${item.slug}`} className="relative block h-full w-full" tabIndex={-1} aria-label={item.name}>
        <Image
          src={item.model}
          alt={`${item.name} — full look`}
          fill
          priority={index < 3}
          loading={index < 3 ? undefined : "eager"}
          sizes={`${w * 2}px`}
          className="select-none object-contain object-bottom"
          draggable={false}
        />
      </Link>
    </motion.div>
  );
}

export function LineupHero({ items }: { items: LineupItem[] }) {
  const track = React.useRef<HTMLElement>(null);
  const { h, step, floor, mobile } = useGeometry();
  const n = items.length;
  const [headerH, setHeaderH] = React.useState(64);
  React.useEffect(() => {
    const read = () => setHeaderH(window.innerWidth >= 1024 ? 72 : 64);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  const { scrollYProgress } = useScroll({ target: track, offset: [`start ${headerH}px`, "end end"] });
  // 1:1 linear scrub: progress 0 → first look centred, 1 → last look centred
  const active = useTransform(scrollYProgress, [0, 1], [0, Math.max(n - 1, 0)]);
  const x = useTransform(active, (a) => -a * step);
  const introOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.08], [0, -24]);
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
      style={{ height: mobile ? "360vh" : "600vh" }}
      aria-label="Winter line-up"
      data-testid="lineup-hero"
    >
      <div className="sticky top-16 h-[calc(100svh-100px)] overflow-hidden bg-paper lg:top-[72px] lg:h-[calc(100svh-108px)]">
        {/* studio floor: a whisper of a horizon and a faintly warmer floor */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0" style={{ height: floor + Math.round(h * 0.09) }}>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#EFE5CF]/60 to-[#ECE2CA]/70" />
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ink/[0.09] to-transparent" />
        </div>

        {/* models row, feet on the floor */}
        <div className="absolute inset-x-0" style={{ bottom: floor, height: h }}>
          <motion.div className="absolute bottom-0 left-1/2 h-full" style={{ x }}>
            {items.map((it, i) => (
              <Model key={it.id} item={it} index={i} active={active} h={h} step={step} />
            ))}
          </motion.div>
        </div>

        {/* intro title */}
        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className={cn(
            "pointer-events-none absolute z-30",
            mobile ? "inset-x-5 top-5 text-center" : "left-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] top-1/2 max-w-[min(26vw,380px)] -translate-y-[60%]",
          )}
          data-testid="lineup-intro"
        >
          <p className="eyebrow text-muted">Winter {new Date().getFullYear()}</p>
          <h1 className={cn("mt-3 font-serif leading-[0.95] text-ink", mobile ? "text-[34px]" : "text-[clamp(2.8rem,4.6vw,5rem)]")}>
            {n === 6 ? "Six" : String(n)} layers for <em className="serif-italic">cold</em> days.
          </h1>
          {!mobile && (
            <>
              <p className="mt-5 max-w-[17rem] text-[15px] leading-relaxed text-ink/70">The winter line-up, worn. Scroll to walk the studio, or open a look.</p>
              <div className="mt-8 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink/60">
                <span className="relative h-10 w-px overflow-hidden bg-ink/20">
                  <motion.span className="absolute inset-x-0 top-0 h-4 bg-ink" animate={{ y: [-16, 40] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} />
                </span>
                Scroll to explore
              </div>
            </>
          )}
        </motion.div>

        {/* top-right label */}
        <div className={cn("absolute z-30 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/60", mobile ? "hidden" : "right-[max(2.5rem,calc((100vw-1400px)/2+2.5rem))] top-8")}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={String(end)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }} className="block">
              {end ? "All pieces available below ↓" : "Winter line-up · Scroll to explore"}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* bottom bar */}
        <div className="absolute inset-x-0 bottom-0 z-30">
          <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-5 pb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:px-10 sm:pb-10">
            <div className="flex min-w-0 items-end gap-4 sm:block">
              <p className="shrink-0 font-serif text-[15px] tabular-nums text-ink/70" data-testid="lineup-counter">
                <span className="text-[26px] text-ink sm:text-[32px]">{pad(idx + 1)}</span> / {pad(n)}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={current.id} className="min-w-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  <p className="mt-1 truncate text-[14px] font-semibold text-ink sm:text-[15px]" data-testid="lineup-name">{current.name}</p>
                  <p className="text-[13px] text-ink/65">{current.price}{current.category ? ` · ${current.category}` : ""}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={() => jump(idx - 1)}
                disabled={idx === 0}
                aria-label="Previous piece"
                className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-ink text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
                data-testid="lineup-prev"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => jump(idx + 1)}
                disabled={idx === n - 1}
                aria-label="Next piece"
                className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-ink text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink"
                data-testid="lineup-next"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <Link
                href={`/product/${current.slug}`}
                className="group ml-auto inline-flex h-11 items-center gap-2 rounded-[2px] bg-ink px-5 text-[14px] font-semibold text-paper transition-colors hover:bg-ink-deep sm:ml-1"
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
