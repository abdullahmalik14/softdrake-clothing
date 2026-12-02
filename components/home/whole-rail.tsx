"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, useTransition } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check } from "lucide-react";
import type { HomePiece } from "@/lib/home-pieces";
import { subscribe } from "@/app/actions/newsletter";
import { Hanger } from "./hanger";

gsap.registerPlugin(ScrollTrigger);
const pad = (n: number) => String(n).padStart(2, "0");

/** Every piece drops onto one long rail, then the newsletter sign-up. */
export function WholeRail({ pieces }: { pieces: HomePiece[] }) {
  const ref = useRef<HTMLElement>(null);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from("[data-drop]", {
        y: () => -window.innerHeight * 0.45,
        rotation: (i) => (i % 2 ? 9 : -7),
        opacity: 0,
        duration: 1.5,
        stagger: 0.08,
        ease: "elastic.out(1, 0.6)",
        scrollTrigger: { trigger: ref.current, start: "top 62%" },
      });
      gsap.from("[data-rail-line]", { scaleX: 0, transformOrigin: "0% 50%", duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ref.current, start: "top 75%" } });
      gsap.from("[data-news] > *", { y: 30, opacity: 0, duration: 1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: "[data-news]", start: "top 85%" } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative bg-paper pb-24 pt-[104px] md:pb-32" aria-label="The full rail" data-testid="whole-rail">
      <div className="flex flex-col gap-2 px-6 sm:px-10 md:flex-row md:justify-between">
        <p className="mono-label text-[9px] text-ink/60">The full rail — {pad(pieces.length)} pieces</p>
        <p className="mono-label text-[9px] text-ink/60">Hover to swing · Tap one to open it</p>
      </div>
      <div className="relative mt-7">
        <div data-rail-line className="h-[2.5px] w-full bg-[#1d1f1e]" />
        <ul className="flex justify-end px-3 max-md:-space-x-9 max-md:pr-4 md:grid md:grid-cols-8 md:px-6">
          {pieces.map((p, i) => (
            <li key={p.slug} data-drop className="flex justify-center" style={{ zIndex: i }}>
              <Link href={p.href} className="swing block outline-none" aria-label={`${p.short} in ${p.colour}`}>
                <span className="swing-body flex origin-top flex-col items-center">
                  <Hanger className="-mt-[3px] h-[22px] w-[14px] md:h-[26px] md:w-[16px]" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.front} alt="" loading="lazy" className="-mt-px h-[calc(104px*var(--hf))] w-auto max-w-none drop-shadow-[0_14px_14px_rgba(28,36,30,0.14)] md:h-[calc(min(13vw,170px)*var(--hf))]" style={{ "--hf": Math.min(p.hf, 1.25) } as React.CSSProperties} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div data-news className="mx-auto mt-20 max-w-[640px] px-6 text-center md:mt-24">
        <h2 className="font-display text-[42px] leading-[0.95] md:text-[clamp(48px,4.6vw,72px)]">
          Know when the <em className="text-ink/60">rail turns over.</em>
        </h2>
        <p className="mx-auto mt-4 max-w-[380px] text-[13px] leading-[1.6] text-ink/70">
          One short letter a season: new pieces, restocks and the odd note from the workshop. Nothing else.
        </p>
        <form
          className="mx-auto mt-8 flex max-w-[460px] items-center rounded-[10px] border border-ink/10 bg-white/60 p-1.5 pl-4"
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await subscribe(email);
              setState(r);
              if (r.ok) setEmail("");
            });
          }}
          data-testid="home-newsletter"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            aria-label="Email address"
            className="h-10 min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-ink/40 focus:outline-none"
          />
          <button type="submit" disabled={pending} className="flex h-10 items-center gap-2 rounded-[8px] bg-ink px-4 text-[12px] text-paper transition-colors hover:bg-ink-deep disabled:opacity-60">
            {state?.ok ? <Check className="h-4 w-4" /> : "Sign up"} {!state?.ok && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </form>
        <p className={`mt-3 min-h-5 text-[11px] ${state && !state.ok ? "text-[#9a3b2c]" : "text-ink/50"}`} aria-live="polite">
          {state?.message ?? ""}
        </p>
      </div>
    </section>
  );
}
