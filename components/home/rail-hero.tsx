"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import type { HomePiece } from "@/lib/home-pieces";
import { useCart } from "@/lib/cart-store";
import { cn } from "@/lib/utils";
import { Hanger } from "./hanger";
import { getLenis, scrollToY, setScrollLocked } from "./smooth-scroll";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");
type Geo = { w: number; h: number; mobile: boolean };
type Face = "front" | "back";

/** The rail runs slightly downhill to the right, like the bar seen from the front-left. */
function rail(g: Geo) {
  return g.mobile
    ? { x0: 0.2 * g.w, y0: 0.205 * g.h, x1: 1.04 * g.w, y1: 0.25 * g.h }
    : { x0: 0.19 * g.w, y0: 0.205 * g.h, x1: 0.535 * g.w, y1: 0.272 * g.h };
}
function railY(g: Geo, x: number) {
  const r = rail(g);
  return r.y0 + ((x - r.x0) / (r.x1 - r.x0)) * (r.y1 - r.y0);
}

/** Where a hanger sits for a given distance `d` from the piece in front (0 = in front, 1.. = further down the rail). */
function pose(d: number, g: Geo) {
  const m = g.mobile;
  const frontX = (m ? 0.42 : 0.218) * g.w;
  const backX0 = (m ? 0.7 : 0.372) * g.w;
  const stepX = (m ? 0.04 : 0.029) * g.w;
  const back = (k: number) => ({ x: backX0 + k * stepX, rot: -56, scale: Math.max(0.42, (m ? 0.8 : 0.8) - k * 0.032) });
  let x: number;
  let rot: number;
  let scale: number;
  let opacity = 1;
  if (d < 0) {
    const t = Math.min(1, -d);
    x = frontX - t * (m ? 0.75 : 0.34) * g.w;
    rot = t * 22;
    scale = 1 - t * 0.04;
    opacity = 1 - t;
  } else if (d < 1) {
    const b = back(0);
    x = frontX + (b.x - frontX) * d;
    rot = b.rot * d;
    scale = 1 + (b.scale - 1) * d;
  } else {
    const b = back(d - 1);
    x = b.x;
    rot = b.rot;
    scale = b.scale;
  }
  if (d > 7.4) opacity = 0;
  return { x, y: railY(g, x), rot, scale, opacity, z: Math.round(400 - d * 40) };
}

function garmentHeight(g: Geo, detail = false) {
  if (g.mobile) return Math.min(g.h * (detail ? 0.28 : 0.4), g.w * (detail ? 0.7 : 0.92));
  return Math.min(g.h * (detail ? 0.64 : 0.56), g.w * (detail ? 0.42 : 0.38));
}

export function RailHero({ pieces, shippingNote }: { pieces: HomePiece[]; shippingNote: string }) {
  const n = pieces.length;
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railLineRef = useRef<SVGSVGElement>(null);
  const idlePanelRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);

  const [geo, setGeo] = useState<Geo>({ w: 0, h: 0, mobile: false });
  const geoRef = useRef(geo);
  const cur = useRef(0);
  const target = useRef(0);
  const exit = useRef({ v: 0 });
  const [idx, setIdx] = useState(0);
  const idxRef = useRef(0);

  // detail ("taken off the rail") state
  const [open, setOpen] = useState<number | null>(null);
  const openRef = useRef<number | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const dHookRef = useRef<HTMLDivElement>(null);
  const dLiftRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef<HTMLDivElement>(null);
  const dLineRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const frontImgRef = useRef<HTMLImageElement>(null);
  const backImgRef = useRef<HTMLImageElement>(null);
  const [face, setFace] = useState<Face>("front");
  const [size, setSize] = useState<string | null>(null);
  const [needSize, setNeedSize] = useState(false);
  const [adding, setAdding] = useState<"idle" | "adding" | "added">("idle");
  const busy = useRef(false);
  const addToCart = useCart((s) => s.add);
  const setCartOpen = useCart((s) => s.setOpen);

  // ── measure ────────────────────────────────────────────────
  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () => {
      const g = { w: el.clientWidth, h: el.clientHeight, mobile: el.clientWidth < 768 };
      geoRef.current = g;
      setGeo(g);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── per-frame layout of the hangers ───────────────────────
  useEffect(() => {
    const tick = () => {
      const g = geoRef.current;
      if (!g.w) return;
      const c = cur.current + (target.current - cur.current) * 0.1;
      cur.current = Math.abs(target.current - c) < 0.0004 ? target.current : c;
      const ex = exit.current.v;
      for (let i = 0; i < n; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;
        const d = i - cur.current;
        const p = pose(d, g);
        let x = p.x;
        let op = p.opacity;
        if (ex > 0) {
          if (i === openRef.current) op = 0;
          else {
            x += ex * (0.62 + Math.max(0, d) * 0.04) * g.w;
            op *= 1 - ex;
          }
        }
        gsap.set(el, { x, y: p.y, rotationY: p.rot, scale: p.scale, opacity: op, zIndex: p.z, transformPerspective: 1400, transformOrigin: "0 0", force3D: true });
      }
      if (railLineRef.current) railLineRef.current.style.opacity = String(1 - ex);
      if (idlePanelRef.current) {
        idlePanelRef.current.style.opacity = String(1 - Math.min(1, ex * 1.6));
        idlePanelRef.current.style.pointerEvents = ex > 0.01 ? "none" : "";
      }
      if (progressRef.current) progressRef.current.style.transform = `scaleY(${(cur.current + 1) / n})`;
      const r = Math.max(0, Math.min(n - 1, Math.round(cur.current)));
      if (r !== idxRef.current) {
        idxRef.current = r;
        setIdx(r);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [n]);

  // ── scroll: pin the rail and let scroll walk through the pieces ──
  useLayoutEffect(() => {
    if (!sectionRef.current || n < 2) return;
    let snapTimer = 0;
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: () => `+=${window.innerHeight * 0.7 * (n - 1)}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      refreshPriority: 6,
      onUpdate: (self) => {
        if (openRef.current !== null) return;
        target.current = self.progress * (n - 1);
        window.clearTimeout(snapTimer);
        snapTimer = window.setTimeout(() => {
          if (openRef.current !== null || !self.isActive) return;
          const i = Math.round(self.progress * (n - 1));
          const y = self.start + (i / (n - 1)) * (self.end - self.start);
          if (Math.abs(window.scrollY - y) > 2) scrollToY(y, 0.7);
        }, 160);
      },
    });
    stRef.current = st;
    return () => {
      window.clearTimeout(snapTimer);
      st.kill();
      stRef.current = null;
    };
  }, [n]);

  const scrollFor = (i: number) => {
    const st = stRef.current;
    if (!st) return 0;
    return st.start + (i / (n - 1)) * (st.end - st.start);
  };
  const goTo = useCallback(
    (i: number) => {
      const j = Math.max(0, Math.min(n - 1, i));
      if (!stRef.current) {
        target.current = j;
        return;
      }
      scrollToY(scrollFor(j), 1);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [n],
  );

  // ── drag the rail ──────────────────────────────────────────
  const drag = useRef({ x: 0, moved: false, down: false });
  const onStageDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, moved: false, down: true };
  };
  const onStageMove = (e: React.PointerEvent) => {
    if (drag.current.down && Math.abs(e.clientX - drag.current.x) > 8) drag.current.moved = true;
  };
  const onStageUp = (e: React.PointerEvent) => {
    if (!drag.current.down) return;
    drag.current.down = false;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 40 && openRef.current === null) goTo(idxRef.current + (dx < 0 ? 1 : -1));
  };

  // ── open / switch / close the detail view ─────────────────
  const prevOpen = useRef<number | null>(null);
  const openDetail = (i: number) => {
    if (busy.current || openRef.current !== null) return;
    busy.current = true;
    setScrollLocked(true);
    target.current = i;
    cur.current = i;
    openRef.current = i;
    setFace("front");
    setSize(null);
    setNeedSize(false);
    setAdding("idle");
    setOpen(i);
  };

  useLayoutEffect(() => {
    const was = prevOpen.current;
    prevOpen.current = open;
    if (open === null || !rotRef.current || !dHookRef.current) return;
    const g = geoRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (was === null) {
      // fly the hanger off the rail into the detail spot, lift it, turn it once all the way round
      const src = itemRefs.current[open]?.querySelector("img")?.getBoundingClientRect();
      const dst = rotRef.current.getBoundingClientRect();
      const tl = gsap.timeline({ onComplete: () => void (busy.current = false) });
      tl.to(exit.current, { v: 1, duration: 0.9, ease: "power3.inOut" }, 0);
      if (src && dst.height) {
        tl.fromTo(
          dHookRef.current,
          { x: src.left + src.width / 2 - (dst.left + dst.width / 2), y: src.top - dst.top, scale: src.height / dst.height },
          { x: 0, y: 0, scale: 1, duration: 1.05, ease: "expo.inOut", transformOrigin: "0 0" },
          0,
        );
      }
      tl.fromTo(dLineRef.current, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.out", transformOrigin: "0% 50%" }, 0.15);
      tl.fromTo(dLiftRef.current, { y: 0 }, { y: g.mobile ? -18 : -34, duration: 0.5, ease: "power2.out" }, 0.6).to(dLiftRef.current, { y: 0, duration: 0.8, ease: "power3.inOut" }, 1.1);
      if (!reduce) tl.fromTo(rotRef.current, { rotationY: 0 }, { rotationY: 360, duration: 1.7, ease: "power3.inOut", onComplete: () => void gsap.set(rotRef.current, { rotationY: 0 }) }, 0.75);
      if (panelRef.current) tl.fromTo(panelRef.current.children, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: "power3.out" }, 0.5);
      if (controlsRef.current) tl.fromTo(controlsRef.current.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power3.out" }, 0.9);
      return;
    }
    // switched to another piece with the arrows: slide in from the side and turn once
    const dir = was !== null && open < was ? -1 : 1;
    gsap.set(rotRef.current, { rotationY: 0 });
    const tl = gsap.timeline({ onComplete: () => void (busy.current = false) });
    tl.fromTo(dHookRef.current, { x: dir * g.w * 0.25, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "expo.out" }, 0);
    if (!reduce) tl.fromTo(rotRef.current, { rotationY: dir * -180 }, { rotationY: 0, duration: 1.1, ease: "power3.out" }, 0);
    if (panelRef.current) tl.fromTo(panelRef.current.children, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.035, ease: "power3.out" }, 0.1);
  }, [open]);

  const switchDetail = (dir: 1 | -1) => {
    const o = openRef.current;
    if (o === null || busy.current) return;
    const j = (o + dir + n) % n;
    busy.current = true;
    const g = geoRef.current;
    gsap.to(dHookRef.current, {
      x: -dir * g.w * 0.25,
      opacity: 0,
      duration: 0.4,
      ease: "power2.in",
      onComplete: () => {
        openRef.current = j;
        target.current = j;
        cur.current = j;
        // keep the page scroll in step so closing lands on this piece
        const lenis = getLenis();
        const y = scrollFor(j);
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
        setFace("front");
        setSize(null);
        setNeedSize(false);
        setAdding("idle");
        setOpen(j);
      },
    });
  };

  const closeDetail = () => {
    const o = openRef.current;
    if (o === null || busy.current) return;
    busy.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        openRef.current = null;
        busy.current = false;
        setOpen(null);
        setScrollLocked(false);
      },
    });
    const src = rotRef.current?.getBoundingClientRect();
    const dst = itemRefs.current[o]?.querySelector("img")?.getBoundingClientRect();
    if (panelRef.current) tl.to(panelRef.current.children, { opacity: 0, y: 14, duration: 0.35, stagger: 0.02, ease: "power2.in" }, 0);
    if (controlsRef.current) tl.to(controlsRef.current, { opacity: 0, duration: 0.3 }, 0);
    tl.to(rotRef.current, { rotationY: 0, duration: 0.4 }, 0);
    tl.to(dLineRef.current, { scaleX: 0, duration: 0.7, ease: "expo.in", transformOrigin: "0% 50%" }, 0.05);
    if (src && dst && src.height) {
      const cx = gsap.getProperty(dHookRef.current, "x") as number;
      const cy = gsap.getProperty(dHookRef.current, "y") as number;
      tl.to(dHookRef.current, { x: cx + dst.left + dst.width / 2 - (src.left + src.width / 2), y: cy + dst.top - src.top, scale: dst.height / src.height, duration: 0.9, ease: "expo.inOut", transformOrigin: "0 0" }, 0.1);
    }
    tl.to(exit.current, { v: 0, duration: 0.9, ease: "power3.inOut" }, 0.15);
  };

  // escape closes, arrows switch
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDetail();
      if (e.key === "ArrowRight") switchDetail(1);
      if (e.key === "ArrowLeft") switchDetail(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => () => setScrollLocked(false), []);

  // ── turn the garment: buttons and drag ────────────────────
  const turnTo = (f: Face) => {
    setFace(f);
    const now = (gsap.getProperty(rotRef.current, "rotationY") as number) || 0;
    const base = Math.round(now / 360) * 360;
    gsap.to(rotRef.current, { rotationY: base + (f === "back" ? 180 : 0), duration: 0.9, ease: "power3.inOut" });
  };
  const turn = useRef({ x: 0, start: 0, down: false });
  const onTurnDown = (e: React.PointerEvent) => {
    if (busy.current) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    turn.current = { x: e.clientX, start: (gsap.getProperty(rotRef.current, "rotationY") as number) || 0, down: true };
    gsap.killTweensOf(rotRef.current);
  };
  const onTurnMove = (e: React.PointerEvent) => {
    if (!turn.current.down) return;
    gsap.set(rotRef.current, { rotationY: turn.current.start + (e.clientX - turn.current.x) * 0.6 });
  };
  const onTurnUp = () => {
    if (!turn.current.down) return;
    turn.current.down = false;
    const now = (gsap.getProperty(rotRef.current, "rotationY") as number) || 0;
    const snapped = Math.round(now / 180) * 180;
    const f: Face = (((snapped / 180) % 2) + 2) % 2 === 1 ? "back" : "front";
    setFace(f);
    gsap.to(rotRef.current, { rotationY: snapped, duration: 0.6, ease: "power3.out" });
  };

  // ── add to bag: the piece flies into the bag, then the drawer opens ──
  const addToBag = () => {
    if (open === null || adding !== "idle") return;
    const p = pieces[open];
    const v = p.sizes.find((s) => s.size === size);
    if (!v || v.stock <= 0) {
      setNeedSize(true);
      return;
    }
    setAdding("adding");
    const img = (face === "back" ? backImgRef.current : frontImgRef.current) ?? frontImgRef.current;
    const anchor = document.querySelector<HTMLElement>("[data-bag-anchor]");
    const finish = () => {
      addToCart(
        {
          variantId: v.variantId,
          productId: p.productId,
          slug: p.slug,
          name: p.name,
          size: v.size,
          colorName: p.colour,
          colorHex: p.colourHex,
          price: p.price,
          image: p.front,
          garment: p.garment,
          quantity: 1,
          maxStock: v.stock,
        },
        { open: false },
      );
      setAdding("added");
      if (anchor) gsap.fromTo(anchor, { scale: 1.45 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
      window.setTimeout(() => setCartOpen(true), 420);
      window.setTimeout(() => setAdding("idle"), 2600);
    };
    if (!img || !anchor || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.setTimeout(finish, 350);
      return;
    }
    const a = img.getBoundingClientRect();
    const b = anchor.getBoundingClientRect();
    const clone = document.createElement("img");
    clone.src = img.src;
    clone.alt = "";
    Object.assign(clone.style, {
      position: "fixed",
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`,
      zIndex: "9999",
      pointerEvents: "none",
      transformOrigin: "50% 50%",
    });
    document.body.appendChild(clone);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const tl = gsap.timeline({ onComplete: () => (clone.remove(), finish()) });
    tl.to(clone, { x: dx, duration: 0.95, ease: "power2.inOut" }, 0.05)
      .to(clone, { y: dy, duration: 0.95, ease: "back.in(1.4)" }, 0.05)
      .to(clone, { scale: 24 / Math.max(a.height, 1), duration: 0.95, ease: "power2.in" }, 0.05)
      .to(clone, { opacity: 0.5, duration: 0.25 }, 0.8);
  };

  const g = geo;
  const H = g.w ? garmentHeight(g) : 0;
  const hookH = H * 0.11;
  const DH = g.w ? garmentHeight(g, true) : 0;
  const dHookH = DH * 0.11;
  const r = g.w ? rail(g) : null;
  const active = pieces[idx];
  const detail = open !== null ? pieces[open] : null;
  const dhf = detail ? Math.min(detail.hf, g.mobile ? 1.12 : 1.06) : 1;

  return (
    <section
      id="rail"
      ref={sectionRef}
      className="relative h-[100svh] w-full touch-pan-y select-none overflow-hidden bg-paper"
      aria-label="The winter rail"
      data-testid="rail-hero"
    >
      {/* the rail */}
      {r && (
        <svg ref={railLineRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <line x1={r.x0} y1={r.y0} x2={r.x1} y2={r.y1} stroke="#1d1f1e" strokeWidth={g.mobile ? 2 : 2.6} strokeLinecap="round" />
        </svg>
      )}

      {/* the hangers */}
      <div className="absolute inset-0" onPointerDown={onStageDown} onPointerMove={onStageMove} onPointerUp={onStageUp} onPointerCancel={() => (drag.current.down = false)}>
        {g.w > 0 &&
          pieces.map((p, i) => (
            <div key={p.slug} ref={(el) => void (itemRefs.current[i] = el)} className="absolute left-0 top-0 h-0 w-0 will-change-transform" style={{ opacity: 0 }}>
              <button
                type="button"
                className="absolute left-0 top-0 flex -translate-x-1/2 cursor-pointer flex-col items-center outline-none"
                aria-label={i === idx ? `Take the ${p.short} in ${p.colour} off the rail` : `Show the ${p.short} in ${p.colour}`}
                tabIndex={i === idx ? 0 : -1}
                onClick={() => {
                  if (drag.current.moved) return;
                  if (i === idxRef.current) openDetail(i);
                  else goTo(i);
                }}
                data-testid={i === idx ? "rail-front" : undefined}
              >
                <Hanger style={{ height: hookH, width: (hookH * 32) / 52 }} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.front}
                  alt={`${p.short} in ${p.colour}`}
                  draggable={false}
                  style={{ height: H * (g.mobile ? Math.min(p.hf, 1.2) : p.hf), marginTop: -hookH * 0.05 }}
                  className="block max-w-none select-none drop-shadow-[0_22px_24px_rgba(28,36,30,0.16)]"
                />
              </button>
            </div>
          ))}
      </div>

      {/* idle panel: piece details, progress, tagline, arrows */}
      <div ref={idlePanelRef} className="pointer-events-none absolute inset-0">
        {/* vertical progress */}
        <div className="absolute left-10 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex">
          <span className="mono-label text-[9px] text-ink/55">01</span>
          <span className="relative block h-[104px] w-px bg-ink/15">
            <span ref={progressRef} className="absolute inset-0 origin-top bg-ink" style={{ transform: `scaleY(${1 / n})` }} />
          </span>
          <span className="mono-label text-[9px] text-ink/55">{pad(n)}</span>
        </div>

        {active && (
          <>
            {/* desktop details */}
            <div className="pointer-events-auto absolute left-[70%] top-[31%] hidden w-[25%] max-w-[360px] md:block" data-testid="rail-info">
              <div key={active.slug} className="fade-up">
                <p className="mono-label text-ink/55">
                  {pad(idx + 1)} / {pad(n)}
                </p>
                <h1 className="mt-4 font-display text-[clamp(40px,3.6vw,58px)] leading-[0.95] tracking-[-0.01em]">
                  {active.short}
                  <br />
                  <em className="text-ink/60">in {active.colour}</em>
                </h1>
                <span className="mt-6 block h-px w-7 bg-ink/40" />
                <p className="mt-5 max-w-[320px] text-[13px] leading-[1.6] text-ink/80">{active.description}</p>
                <dl className="mt-6 grid grid-cols-[88px_1fr] gap-y-2 text-[12px]">
                  <dt className="mono-label pt-[2px] text-[9px] text-ink/50">Material</dt>
                  <dd>{active.details[0] ?? active.category}</dd>
                  <dt className="mono-label pt-[2px] text-[9px] text-ink/50">Style</dt>
                  <dd>{active.category}</dd>
                  <dt className="mono-label pt-[2px] text-[9px] text-ink/50">Size</dt>
                  <dd>{active.sizes.map((s) => s.size).join(" / ")}</dd>
                </dl>
                <div className="mt-7 flex items-center gap-6 text-[13px]">
                  <span className="font-mono-home">{active.priceLabel}</span>
                  <Link href={active.href} className="inline-flex items-center gap-1.5 border-b border-ink pb-0.5 text-[12px]">
                    More details <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* mobile details */}
            <div className="pointer-events-auto absolute inset-x-6 bottom-[84px] md:hidden" data-testid="rail-info-mobile">
              <div key={active.slug} className="fade-up">
                <p className="mono-label text-ink/55">
                  {pad(idx + 1)} / {pad(n)}
                </p>
                <h1 className="mt-2 font-display text-[34px] leading-none">
                  {active.short} <em className="text-ink/60">in {active.colour}</em>
                </h1>
                <div className="mt-3 flex items-center gap-5 text-[13px]">
                  <span className="font-mono-home">{active.priceLabel}</span>
                  <Link href={active.href} className="inline-flex items-center gap-1 border-b border-ink pb-0.5 text-[12px]">
                    More details <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}

        {/* tagline */}
        <p className="mono-label absolute bottom-9 left-10 hidden text-[9px] text-ink/55 lg:block">
          Winter 26 <span className="mx-2">·</span> <b className="font-medium text-ink">The winter rail</b> <span className="mx-2">·</span> Scroll <span className="mx-2">·</span> Select <span className="mx-2">·</span> Explore
        </p>

        {/* arrows */}
        <div className="pointer-events-auto absolute bottom-6 right-6 flex items-center gap-4 sm:bottom-8 sm:right-10 max-md:left-6 max-md:justify-between">
          <button type="button" onClick={() => goTo(idx - 1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/55 transition hover:bg-white disabled:opacity-30" disabled={idx === 0} aria-label="Previous piece">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="mono-label text-[10px]">
            {pad(idx + 1)} / {pad(n)}
          </span>
          <button type="button" onClick={() => goTo(idx + 1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/55 transition hover:bg-white disabled:opacity-30" disabled={idx === n - 1} aria-label="Next piece" data-testid="rail-next">
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* detail: the piece taken off the rail */}
      {detail && g.w > 0 && (
        <div ref={detailRef} className="absolute inset-0 z-[500]" data-testid="rail-detail">
          <div ref={dLineRef} className="absolute left-0 h-[2.5px] bg-[#1d1f1e]" style={{ top: g.mobile ? g.h * 0.15 : g.h * 0.185, width: g.mobile ? g.w : g.w * 0.55 }} />

          <button
            type="button"
            onClick={closeDetail}
            className={cn(
              "absolute flex items-center gap-2 rounded-[8px] bg-white/75 px-3.5 py-2 text-[12px] shadow-[0_1px_0_rgba(0,0,0,0.04)] transition hover:bg-white",
              g.mobile ? "left-5" : "right-10 top-[96px]",
            )}
            style={g.mobile ? { top: g.h * 0.15 - 18 } : undefined}
            data-testid="rail-back"
          >
            Back to the rail <X className="h-3.5 w-3.5" />
          </button>

          {/* garment hook point */}
          <div ref={dHookRef} className="absolute h-0 w-0" style={{ left: g.mobile ? g.w * 0.5 : g.w * 0.27, top: g.mobile ? g.h * 0.15 : g.h * 0.185 }}>
            <div ref={dLiftRef}>
              <div className="absolute left-0 top-0 flex -translate-x-1/2 flex-col items-center" style={{ perspective: 1600 }}>
                <Hanger style={{ height: dHookH, width: (dHookH * 32) / 52 }} />
                <div
                  ref={rotRef}
                  className="relative cursor-grab touch-none active:cursor-grabbing"
                  style={{ transformStyle: "preserve-3d", marginTop: -dHookH * 0.05 }}
                  onPointerDown={onTurnDown}
                  onPointerMove={onTurnMove}
                  onPointerUp={onTurnUp}
                  onPointerCancel={onTurnUp}
                  data-testid="rail-turn"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img ref={frontImgRef} src={detail.front} alt={`${detail.short} in ${detail.colour}, front`} draggable={false} className="face block max-w-none drop-shadow-[0_26px_28px_rgba(28,36,30,0.18)]" style={{ height: DH * dhf }} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img ref={backImgRef} src={detail.back} alt={`${detail.short} in ${detail.colour}, back`} draggable={false} className="face absolute inset-0 block h-full w-full max-w-none drop-shadow-[0_26px_28px_rgba(28,36,30,0.18)]" style={{ transform: "rotateY(180deg)" }} />
                </div>
              </div>
            </div>
          </div>

          {/* controls: arrows, front/back, drag hint */}
          <div
            ref={controlsRef}
            className={cn("absolute flex items-center gap-3", g.mobile ? "left-1/2 -translate-x-1/2" : "bottom-8 left-10")}
            style={g.mobile ? { top: g.h * 0.15 + DH * dhf + dHookH + 14 } : undefined}
          >
            {!g.mobile && (
              <>
                <button type="button" onClick={() => switchDetail(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/60 hover:bg-white" aria-label="Previous piece">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => switchDetail(1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/60 hover:bg-white" aria-label="Next piece" data-testid="detail-next">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            )}
            <div className="ml-3 flex rounded-[9px] bg-white/60 p-1 text-[12px] max-md:ml-0">
              {(["front", "back"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => turnTo(f)}
                  className={cn("rounded-[7px] px-4 py-1.5 capitalize transition-colors", face === f ? "bg-ink text-paper" : "text-ink/70 hover:text-ink")}
                  aria-pressed={face === f}
                  data-testid={`face-${f}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <span className="mono-label hidden text-[9px] text-ink/50 sm:inline">Drag to turn</span>
          </div>

          {/* purchase panel */}
          <div
            className={cn(
              g.mobile
                ? "absolute inset-x-0 bottom-0 max-h-[46%] overflow-y-auto rounded-t-[14px] bg-white px-5 pb-6 pt-5 shadow-[0_-12px_40px_rgba(20,30,24,0.1)]"
                : "absolute left-[56%] top-[24%] w-[32%] max-w-[440px]",
            )}
            data-lenis-prevent
          >
            {g.mobile && (
              <div className="mb-3 flex items-center justify-between">
                <button type="button" onClick={() => switchDetail(-1)} className="flex h-9 w-9 items-center justify-center rounded-full bg-paper" aria-label="Previous piece">
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="mono-label text-[9px] text-ink/50">Drag to turn</span>
                <button type="button" onClick={() => switchDetail(1)} className="flex h-9 w-9 items-center justify-center rounded-full bg-paper" aria-label="Next piece">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
            <div ref={panelRef} key={detail.slug}>
              <div className="flex items-center justify-between">
                <p className="mono-label text-[9px] text-ink/55">
                  {pad(detail.index + 1)} / {pad(n)} — {detail.category}
                </p>
                {g.mobile && <span className="font-mono-home text-[13px]">{detail.priceLabel}</span>}
              </div>
              <h2 className={cn("font-display leading-[0.95]", g.mobile ? "mt-2 text-[32px]" : "mt-4 text-[clamp(44px,4vw,64px)]")}>
                {detail.short}
                {g.mobile ? " " : <br />}
                <em className="text-ink/60">in {detail.colour}</em>
              </h2>
              {!g.mobile && <p className="mt-5 font-mono-home text-[13px]">{detail.priceLabel}</p>}
              <p className="mt-4 max-w-[400px] text-[13px] leading-[1.6] text-ink/80">{detail.description}</p>
              <div className="mt-6 flex items-center justify-between text-[12px]">
                <span className={cn(needSize && !size && "text-[#9a3b2c]")}>{needSize && !size ? "Pick a size first" : "Size"}</span>
                <Link href="/size-guide" className="text-ink/50 underline-offset-2 hover:underline">
                  Size guide
                </Link>
              </div>
              <div className="mt-2.5 grid grid-cols-5 gap-2" role="radiogroup" aria-label="Size">
                {detail.sizes.map((s) => {
                  const out = s.stock <= 0;
                  return (
                    <button
                      key={s.size}
                      type="button"
                      role="radio"
                      aria-checked={size === s.size}
                      disabled={out}
                      onClick={() => {
                        setSize(s.size);
                        setNeedSize(false);
                      }}
                      className={cn(
                        "h-10 rounded-[8px] border text-[12px] transition-colors",
                        size === s.size ? "border-ink bg-ink text-paper" : "border-ink/12 bg-white/70 hover:border-ink/50",
                        out && "cursor-not-allowed text-ink/30 line-through",
                        needSize && !size && "border-[#9a3b2c]/50",
                      )}
                      data-testid={`size-${s.size}`}
                    >
                      {s.size}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={addToBag}
                className={cn(
                  "mt-3 flex h-12 w-full items-center justify-between rounded-[9px] px-5 text-[13px] text-paper transition-colors duration-500",
                  adding === "added" ? "bg-sage" : "bg-ink hover:bg-ink-deep",
                )}
                aria-live="polite"
                data-testid="rail-add"
              >
                <span className="flex items-center gap-2">
                  {adding === "adding" ? "Adding…" : adding === "added" ? (
                    <>
                      Added to bag <Check className="h-4 w-4" />
                    </>
                  ) : (
                    "Add to bag"
                  )}
                </span>
                <span className="font-mono-home text-[12px] text-paper/80">{detail.priceLabel}</span>
              </button>
              <p className="mt-2.5 text-[11px] text-ink/55">{shippingNote}</p>
              <dl className="mt-5 divide-y divide-ink/10 border-y border-ink/10 text-[12px]">
                {[
                  ["Fabric", detail.details[0]],
                  ["Detail", detail.details[1]],
                  ["Care", detail.details[detail.details.length - 1]],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[96px_1fr] py-2.5">
                      <dt className="text-ink/55">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
              </dl>
              <Link href={detail.href} className="mt-4 inline-flex items-center gap-1.5 border-b border-ink pb-0.5 text-[12px]">
                More details <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
