"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomePiece } from "@/lib/home-pieces";

gsap.registerPlugin(ScrollTrigger);

/**
 * The brand name cut out of the cream page with the workshop photo showing through the letters.
 * Scrolling zooms through the letters until the photo fills the screen, then the caption comes up.
 */
export function MaskZoom({ piece }: { piece?: HomePiece }) {
  const ref = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<SVGTextElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const topRef = useRef<HTMLParagraphElement>(null);
  const bottomRef = useRef<HTMLParagraphElement>(null);
  const capRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 1440, h: 900 });
  const [fontsReady, setFontsReady] = useState(false);
  useLayoutEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth || 1440, h: el.clientHeight || 900 });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !svgRef.current) return;
    // zoom towards the stem of the "d" so the camera flies through a letter
    let ox = box.w * 0.6;
    let oy = box.h * 0.5;
    try {
      const t = textRef.current;
      if (t && t.getNumberOfChars() > 5) {
        const c = t.getExtentOfChar(5);
        ox = c.x + c.width * 0.82;
        oy = c.y + c.height * 0.62;
      }
    } catch {
      /* fonts not ready: keep the fallback origin */
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 2.2}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          refreshPriority: 3,
          onUpdate: (self) => {
            el.dataset.navDark = self.progress > 0.62 ? "true" : "false";
          },
        },
      });
      tl.set(svgRef.current, { transformOrigin: `${ox}px ${oy}px` }, 0)
        .fromTo(imgRef.current, { scale: 1.18 }, { scale: 1, ease: "none", duration: 1 }, 0)
        .to(topRef.current, { y: -80, opacity: 0, ease: "power2.in", duration: 0.25 }, 0.08)
        .to(bottomRef.current, { y: 80, opacity: 0, ease: "power2.in", duration: 0.25 }, 0.08)
        .to(svgRef.current, { scale: 34, ease: "power3.in", duration: 0.55 }, 0.12)
        .to(svgRef.current, { opacity: 0, ease: "none", duration: 0.1 }, 0.57)
        .fromTo(shadeRef.current, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: "none" }, 0.66)
        .fromTo(capRef.current ? capRef.current.children : [], { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: 0.18, ease: "power3.out" }, 0.7)
        .to({}, { duration: 0.12 });
    }, el);
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [box, fontsReady]);

  const fs = Math.min(box.w * 0.19, box.h * 0.36);
  return (
    <section ref={ref} className="relative h-[100svh] w-full overflow-hidden bg-paper" data-nav-dark="false" aria-label="Made slowly, kept for years" data-testid="mask-zoom">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} src="/home/ed-workshop.webp" alt="Our model in the rust bomber at the cutting table in the workshop" className="absolute inset-0 h-full w-full object-cover object-[40%_50%]" />
      <svg ref={svgRef} className="absolute inset-0 h-full w-full will-change-transform" viewBox={`0 0 ${box.w} ${box.h}`} preserveAspectRatio="none" aria-hidden>
        <defs>
          <mask id="sd-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={box.w} height={box.h}>
            <rect width={box.w} height={box.h} fill="white" />
            <text
              ref={textRef}
              x={(box.w - box.w * (box.w < 768 ? 0.9 : 0.82)) / 2}
              y={box.h / 2 + fs * 0.36}
              fontSize={fs}
              fontWeight={900}
              letterSpacing={-fs * 0.045}
              textLength={box.w * (box.w < 768 ? 0.9 : 0.82)}
              lengthAdjust="spacingAndGlyphs"
              style={{ fontFamily: "var(--ff-grotesk), Inter, sans-serif" }}
              fill="black"
            >
              softdrake
            </text>
          </mask>
        </defs>
        <rect width={box.w} height={box.h} fill="var(--paper)" mask="url(#sd-mask)" />
      </svg>
      <p ref={topRef} className="absolute inset-x-0 top-[18%] text-center font-display text-[32px] md:top-[17%] md:text-[clamp(36px,3.4vw,54px)]">
        Made slowly.
      </p>
      <p ref={bottomRef} className="absolute inset-x-0 bottom-[17%] text-center font-display text-[32px] italic text-ink/70 md:text-[clamp(36px,3.4vw,54px)]">
        Kept for years.
      </p>

      <div ref={shadeRef} className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,22,18,0.7),transparent_60%)] opacity-0 md:bg-[linear-gradient(to_right,rgba(16,22,18,0.55),rgba(16,22,18,0.1)_55%,transparent)]" />
      <div ref={capRef} className="absolute bottom-[12%] left-6 max-w-[420px] text-paper sm:left-10 md:top-[22%] md:bottom-auto">
        <h2 className="font-display text-[44px] leading-[0.92] opacity-0 md:text-[clamp(52px,5vw,80px)]">
          Made slowly.
          <br />
          <em className="text-paper/80">Kept for years.</em>
        </h2>
        <p className="mt-5 text-[13px] leading-[1.65] text-paper/85 opacity-0">
          Every piece begins at one long table: a paper pattern, a roll of cloth and a pair of shears. We cut in small runs and mend what we
          sell, for as long as you keep wearing it.
        </p>
        {piece && (
          <Link href={piece.href} className="mt-6 inline-flex items-center gap-3 rounded-[9px] bg-paper px-4 py-2.5 text-[12px] text-ink opacity-0 transition hover:bg-white" data-testid="mask-piece">
            {piece.short} in {piece.colour} · <span className="font-mono-home">{piece.priceLabel}</span>
            <span className="border-b border-ink">View</span>
          </Link>
        )}
      </div>
    </section>
  );
}
