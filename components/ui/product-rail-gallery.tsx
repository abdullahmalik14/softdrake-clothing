"use client";

/**
 * ProductRailGallery — clothes hanging on a rail. Hover a garment and it
 * swings/turns on its hanger and a price tag drops down.
 *
 * NOTE: interim in-house implementation. The 21st.dev
 * `product-rail-gallery.tsx` from the client brief can replace this file;
 * keep the exported `RailProduct` shape (or adapt app/(store)/page.tsx).
 */
import * as React from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { GarmentArt } from "@/components/store/garment-art";
import { cn } from "@/lib/utils";

export type RailProduct = {
  id: string;
  name: string;
  /** Text printed on the hanging tag, e.g. "Rs. 8,990" */
  tag: string;
  href: string;
  garment: string;
  color: string;
  image?: string | null;
  category?: string | null;
};

function Hanger({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} aria-hidden>
      <path d="M60 2 C68 2 70 12 62 16 L60 18" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 18 L8 50 Q4 54 10 54 L110 54 Q116 54 112 50 Z" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" />
    </svg>
  );
}

function RailItem({ p, index, pointerX }: { p: RailProduct; index: number; pointerX: MotionValue<number> }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [hover, setHover] = React.useState(false);

  // Garments lean away from the cursor as it passes along the rail.
  const lean = useTransform(pointerX, (x) => {
    const el = ref.current;
    if (!el || x < 0) return 0;
    const r = el.getBoundingClientRect();
    const d = x - (r.left + r.width / 2);
    const fall = Math.max(0, 1 - Math.abs(d) / 260);
    return -Math.sign(d) * fall * 7;
  });
  const leanSpring = useSpring(lean, { stiffness: 120, damping: 9, mass: 0.6 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: 0.06 * index, type: "spring", stiffness: 90, damping: 14 }}
      className="relative w-[180px] shrink-0 sm:w-[210px]"
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <Link href={p.href} className="group block outline-none" aria-label={`${p.name}, ${p.tag}`} draggable={false}>
        <motion.div style={{ rotate: leanSpring, transformOrigin: "50% 0%" }}>
          <motion.div
            animate={
              hover
                ? { rotateY: [0, -28, 18, -8, 0], rotate: [0, 4, -3, 1.5, 0], y: -6, scale: 1.05 }
                : { rotateY: 0, rotate: [0, 1.2, 0, -1.2, 0], y: 0, scale: 1 }
            }
            transition={
              hover
                ? { duration: 1.1, ease: "easeOut", y: { type: "spring", stiffness: 200, damping: 16 }, scale: { type: "spring", stiffness: 200, damping: 16 } }
                : { duration: 6 + (index % 3), repeat: Infinity, ease: "easeInOut", delay: index * 0.3 }
            }
            style={{ transformOrigin: "50% 0%", transformPerspective: 900 }}
            className="relative"
          >
            <Hanger className="mx-auto -mb-3 h-10 w-24 text-[color:var(--color-accent)] drop-shadow" />
            <div className="relative mx-auto aspect-[5/6] w-full drop-shadow-[0_24px_24px_rgba(0,0,0,0.35)]">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt={p.name} className="h-full w-full rounded-t-[40%] object-cover" draggable={false} />
              ) : (
                <GarmentArt type={p.garment} color={p.color} title={p.name} />
              )}
            </div>
          </motion.div>

          {/* swinging price tag */}
          <motion.div
            initial={false}
            animate={hover ? { opacity: 1, y: 0, rotate: [-14, 8, -4, 0] } : { opacity: 0, y: -18, rotate: -14 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            style={{ transformOrigin: "50% 0%" }}
            className="pointer-events-none absolute left-[62%] top-10 z-10"
          >
            <div className="mx-auto h-8 w-px bg-[color:var(--color-paper)]/60" />
            <div className="relative rounded-md bg-[color:var(--color-paper)] px-3 py-2 text-center text-[color:var(--color-ink)] shadow-xl">
              <span className="absolute left-1/2 top-1 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[color:var(--color-ink)]/40" />
              <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[color:var(--color-muted)]">{p.category ?? "Winter"}</div>
              <div className="whitespace-nowrap font-serif text-lg leading-tight">{p.tag}</div>
            </div>
          </motion.div>
        </motion.div>
        <div className="mt-4 text-center">
          <div className="truncate text-sm text-[color:var(--color-paper)]/90 transition group-hover:text-[color:var(--color-paper)]">{p.name}</div>
        </div>
      </Link>
    </motion.div>
  );
}

export function ProductRailGallery({ products, className }: { products: RailProduct[]; className?: string }) {
  const pointerX = useMotionValue(-1);
  const viewport = React.useRef<HTMLDivElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const [limit, setLimit] = React.useState(0);

  React.useEffect(() => {
    const measure = () => {
      if (!viewport.current || !track.current) return;
      setLimit(Math.max(0, track.current.scrollWidth - viewport.current.clientWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [products.length]);

  if (!products.length) return null;

  return (
    <div
      ref={viewport}
      className={cn("relative overflow-hidden select-none", className)}
      onPointerMove={(e) => pointerX.set(e.clientX)}
      onPointerLeave={() => pointerX.set(-1)}
    >
      {/* the rail */}
      <div className="pointer-events-none absolute inset-x-0 top-[6px] z-0 h-[6px] rounded-full bg-gradient-to-b from-[#e2c48f] via-[color:var(--color-accent)] to-[#6e5430] shadow-[0_6px_14px_rgba(0,0,0,0.45)]" />
      <motion.div
        ref={track}
        drag={limit > 0 ? "x" : false}
        dragConstraints={{ left: -limit, right: 0 }}
        dragElastic={0.08}
        className={cn("relative z-[1] flex gap-6 px-8 pb-6 sm:gap-10 sm:px-16", limit > 0 ? "cursor-grab active:cursor-grabbing" : "justify-center")}
      >
        {products.map((p, i) => (
          <RailItem key={p.id} p={p} index={i} pointerX={pointerX} />
        ))}
      </motion.div>
    </div>
  );
}

export default ProductRailGallery;
