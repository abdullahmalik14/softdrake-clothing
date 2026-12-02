"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomePiece } from "@/lib/home-pieces";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const SHOTS = [
  { src: "/home/g-morning.webp", caption: "Coffee before work", slug: "merino-crew-knit", w: "md:w-[24vw]", h: "md:h-[50vh]", y: "md:translate-y-[6vh]" },
  { src: "/home/g-coast.webp", caption: "Sunday on the coast path", slug: "heavyweight-pullover-hoodie", w: "md:w-[20vw]", h: "md:h-[38vh]", y: "md:-translate-y-[18vh]" },
  { src: "/home/g-rain.webp", caption: "Walking home in the rain", slug: "arctic-quilted-puffer", w: "md:w-[27vw]", h: "md:h-[62vh]", y: "md:translate-y-[2vh]" },
  { src: "/home/g-reading.webp", caption: "Chapter eleven, by the window", slug: "cable-knit-sweater", w: "md:w-[22vw]", h: "md:h-[44vh]", y: "md:translate-y-[16vh]" },
  { src: "/home/ed-street.webp", caption: "Out early, back late", slug: "camel-wrap-overcoat", w: "md:w-[34vw]", h: "md:h-[46vh]", y: "md:-translate-y-[10vh]" },
];

/** Pinned horizontal gallery: the page scrolls sideways through everyday shots, each image drifting inside its frame. */
export function OrdinaryDays({ pieces }: { pieces: HomePiece[] }) {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const track = trackRef.current;
    if (!el || !track) return;
    const ctx = gsap.context(() => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, pin: true, scrub: true, invalidateOnRefresh: true, refreshPriority: 2 },
      });
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((img) => {
        gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative h-[100svh] w-full overflow-hidden bg-paper" aria-label="Clothes for the long week" data-testid="ordinary-days">
      <div ref={trackRef} className="flex h-full w-max items-center gap-[8vw] pl-6 pr-[8vw] will-change-transform sm:pl-10 md:gap-[4vw]">
        <div className="w-[78vw] shrink-0 md:w-[26vw]">
          <p className="mono-label text-[9px] text-ink/55">In the wild</p>
          <h2 className="mt-4 font-display text-[48px] leading-[0.92] md:text-[clamp(52px,4.6vw,76px)]">
            Clothes for
            <br />
            <em className="text-ink/60">the long week.</em>
          </h2>
          <p className="mt-5 max-w-[300px] text-[13px] leading-[1.6] text-ink/75">
            No runway, no studio lights. The same eight pieces, worn the way they are meant to be: often, and without much thought.
          </p>
        </div>
        {SHOTS.map((s) => {
          const p = pieces.find((x) => x.slug === s.slug);
          return (
            <figure key={s.src} className={cn("shrink-0", s.y)}>
              <div className={cn("relative h-[52vh] w-[72vw] overflow-hidden bg-stone", s.w, s.h)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img data-drift src={s.src} alt={s.caption} loading="lazy" className="absolute inset-y-0 -left-[8%] h-full w-[116%] max-w-none object-cover" />
              </div>
              <figcaption className="mt-3 flex items-start gap-2 text-[12px]">
                <span className="text-ink/40">—</span>
                <span>
                  {s.caption}
                  {p && (
                    <Link href={p.href} className="block text-[11px] text-ink/55 hover:text-ink">
                      {p.short} in {p.colour} · {p.priceLabel}
                    </Link>
                  )}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
