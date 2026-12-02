"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomePiece } from "@/lib/home-pieces";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);
const pad = (n: number) => String(n).padStart(2, "0");

/** "Wear it": one model, pinned; each scroll step takes the next piece off the rail and puts it on him. */
export function TryOn({ pieces }: { pieces: HomePiece[] }) {
  const n = pieces.length;
  const sectionRef = useRef<HTMLElement>(null);
  const modelRefs = useRef<(HTMLImageElement | null)[]>([]);
  const ghostRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLImageElement>(null);
  const [idx, setIdx] = useState(0);
  const idxRef = useRef(0);
  const prev = useRef(0);

  useLayoutEffect(() => {
    if (!sectionRef.current || n < 2) return;
    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: () => `+=${window.innerHeight * 0.55 * (n - 1)}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      refreshPriority: 5,
      onUpdate: (self) => {
        const i = Math.max(0, Math.min(n - 1, Math.round(self.progress * (n - 1))));
        if (i !== idxRef.current) {
          idxRef.current = i;
          setIdx(i);
        }
      },
    });
    return () => st.kill();
  }, [n]);

  useEffect(() => {
    const from = prev.current;
    prev.current = idx;
    modelRefs.current.forEach((el, i) => {
      if (!el) return;
      if (i === idx) gsap.fromTo(el, { opacity: from === idx ? 1 : 0, y: from === idx ? 0 : 12 }, { opacity: 1, y: 0, duration: 0.75, ease: "power3.out", delay: from === idx ? 0 : 0.18 });
      else gsap.to(el, { opacity: 0, duration: 0.5, ease: "power2.out" });
    });
    // the garment travels from the rail ghost on the right onto him (or back again when scrolling up)
    const fly = flyRef.current;
    const ghost = ghostRef.current;
    const body = bodyRef.current;
    if (from === idx || !fly || !ghost || !body || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const forward = idx > from;
    fly.src = pieces[forward ? idx : from].front;
    const s = sectionRef.current!.getBoundingClientRect();
    const a = ghost.getBoundingClientRect();
    const b = body.getBoundingClientRect();
    const ghostBox = { x: a.left - s.left, y: a.top - s.top, w: a.width, h: a.height };
    const bodyBox = { x: b.left - s.left, y: b.top - s.top, w: b.width, h: b.height };
    const [p0, p1] = forward ? [ghostBox, bodyBox] : [bodyBox, ghostBox];
    gsap.killTweensOf(fly);
    gsap.fromTo(
      fly,
      { x: p0.x, y: p0.y, height: p0.h, opacity: forward ? 0.55 : 0.0 },
      { x: p1.x + p1.w / 2 - (p1.h * 0.75) / 2, y: p1.y, height: p1.h, opacity: forward ? 0 : 0.4, duration: 0.85, ease: "power3.inOut" },
    );
  }, [idx, pieces]);

  const p = pieces[idx];
  const next = pieces[idx + 1];
  const before = pieces[idx - 1];
  if (!p) return null;

  return (
    <section ref={sectionRef} className="relative h-[100svh] w-full overflow-hidden bg-paper" aria-label="Wear it" data-testid="try-on">
      {/* intro */}
      <div className="absolute left-6 top-[12%] z-10 sm:left-10 md:top-[18%]">
        <p className="mono-label text-[9px] text-ink/55">Wear it</p>
        <h2 className="mt-3 font-display text-[30px] leading-[0.95] md:mt-5 md:text-[clamp(44px,4vw,64px)]">
          Same man,<br className="max-md:hidden" /> <em className="text-ink/60">eight layers.</em>
        </h2>
        <p className="mt-5 hidden max-w-[320px] text-[13px] leading-[1.6] text-ink/75 md:block">
          Keep scrolling and the next piece leaves the rail and lands on him. The trousers stay, the trainers stay; only the top layer moves.
        </p>
      </div>

      {/* ghosts: the piece before drifts away left, the next waits on the right */}
      <div className="pointer-events-none absolute left-[15%] top-[45%] hidden h-[25%] opacity-[0.12] blur-[1px] md:block">
        {before && (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={before.slug} src={before.front} alt="" className="fade-up h-full w-auto" />
        )}
      </div>
      <div ref={ghostRef} className="pointer-events-none absolute right-[18%] top-[26%] h-[22%] opacity-[0.28] md:right-[16%] md:h-[36%] md:opacity-[0.4]">
        {next && (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={next.slug} src={next.front} alt="" className="fade-up h-full w-auto" />
        )}
      </div>

      {/* the model */}
      <div className="absolute bottom-[17%] left-1/2 h-[56%] -translate-x-1/2 md:bottom-[4%] md:h-[84%]" style={{ aspectRatio: "390 / 1163" }}>
        <div className="absolute -bottom-[1%] left-1/2 h-[5%] w-[150%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(24,34,28,0.22),transparent)]" aria-hidden />
        {pieces.map((m, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={m.slug}
            ref={(el) => void (modelRefs.current[i] = el)}
            src={m.model}
            alt={i === idx ? `Model wearing the ${m.short} in ${m.colour}` : ""}
            className="absolute inset-0 h-full w-full object-contain object-bottom"
            style={{ opacity: i === 0 ? 1 : 0 }}
            loading={i < 2 ? "eager" : "lazy"}
          />
        ))}
        <div ref={bodyRef} className="pointer-events-none absolute left-[10%] top-[13%] h-[33%] w-[80%]" aria-hidden />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={flyRef} alt="" aria-hidden className="pointer-events-none absolute left-0 top-0 z-20 w-auto max-w-none opacity-0" />

      {/* list of pieces */}
      <ol className="absolute right-10 top-1/2 hidden -translate-y-1/2 text-[12px] lg:block" aria-hidden>
        {pieces.map((m, i) => (
          <li key={m.slug} className={cn("flex h-7 items-center gap-3 transition-all duration-500", i === idx ? "opacity-100" : i === idx + 1 ? "opacity-35" : "opacity-0")} style={{ transform: `translateY(${(3.5 - idx) * 28}px)` }}>
            <span className="font-mono-home text-[10px] text-ink/55">{pad(i + 1)}</span>
            {m.short}
          </li>
        ))}
      </ol>

      {/* current piece */}
      <div className="absolute bottom-6 left-6 right-6 z-10 flex items-end justify-between sm:left-10 md:bottom-[9%] md:block">
        <div key={p.slug} className="fade-up">
          <p className="mono-label text-[9px] text-ink/55">
            {pad(idx + 1)} / {pad(n)}
          </p>
          <h3 className="mt-2 font-display text-[26px] leading-none md:mt-3 md:text-[38px]">
            {p.short}
            <em className="block text-[0.72em] text-ink/60 max-md:inline max-md:pl-2">in {p.colour}</em>
          </h3>
          <span className="mt-2 block font-mono-home text-[12px] md:hidden">{p.priceLabel}</span>
        </div>
        <div className="flex items-center gap-4 md:mt-5">
          <span className="hidden font-mono-home text-[12px] md:inline">{p.priceLabel}</span>
          <Link href={p.href} className="inline-flex h-9 items-center rounded-[9px] bg-ink px-4 text-[12px] text-paper transition-colors hover:bg-ink-deep" data-testid="tryon-view">
            View piece
          </Link>
        </div>
      </div>
    </section>
  );
}
