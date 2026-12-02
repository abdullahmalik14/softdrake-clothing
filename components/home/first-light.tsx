"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomePiece } from "@/lib/home-pieces";

gsap.registerPlugin(ScrollTrigger);

/** Full-bleed street shot with a slow parallax and the headline set bottom-left. */
export function FirstLight({ piece }: { piece?: HomePiece }) {
  const ref = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(imgRef.current, { yPercent: -8, scale: 1.16 }, { yPercent: 8, scale: 1.04, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true, refreshPriority: 4 } });
      if (textRef.current)
        gsap.from(textRef.current.children, { y: 40, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ref.current, start: "top 55%", refreshPriority: 4 } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} className="relative h-[100svh] w-full overflow-hidden bg-ink" data-nav-dark="true" aria-label="First light" data-testid="first-light">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} src="/home/ed-street.webp" alt="Our model walking down a quiet street in the charcoal overcoat" className="absolute inset-0 h-full w-full object-cover object-[70%_50%]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(16,22,18,0.55),transparent_45%)]" />
      <div ref={textRef} className="absolute bottom-10 left-6 right-6 flex flex-col gap-5 text-paper sm:bottom-14 sm:left-10 md:flex-row md:items-end md:justify-between">
        <h2 className="font-display text-[44px] leading-[0.92] md:text-[clamp(56px,6vw,96px)]">
          First light,
          <br />
          <em className="text-paper/75">first layer.</em>
        </h2>
        {piece && (
          <Link href={piece.href} className="inline-flex w-fit items-center gap-3 rounded-[9px] bg-paper/90 px-4 py-2.5 text-[12px] text-ink backdrop-blur transition hover:bg-paper">
            {piece.short} in {piece.colour} · <span className="font-mono-home">{piece.priceLabel}</span>
            <span className="border-b border-ink">View</span>
          </Link>
        )}
      </div>
    </section>
  );
}
