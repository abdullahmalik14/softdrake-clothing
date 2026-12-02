"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cartCount, useCart } from "@/lib/cart-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Rail", href: "/#rail" },
  { label: "Lookbook", href: "/lookbook" },
  { label: "Studio", href: "/the-house" },
];

/**
 * Transparent top bar for the home page. Text turns cream over full-bleed photos and the footer:
 * any element marked data-nav-dark="true" under the bar flips it.
 */
export function HomeNav() {
  const { items, setOpen } = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;
  const [dark, setDark] = useState(false);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const marks = document.querySelectorAll<HTMLElement>("[data-nav-dark]");
      let next = false;
      marks.forEach((el) => {
        if (el.dataset.navDark !== "true") return;
        const r = el.getBoundingClientRect();
        if (r.top <= 36 && r.bottom >= 36) next = true;
      });
      setDark(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const id = window.setInterval(check, 400);
    check();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearInterval(id);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-[60] transition-colors duration-500",
        dark ? "text-paper" : "text-ink",
      )}
      data-testid="home-nav"
    >
      <div className="flex h-[72px] items-center justify-between px-6 sm:px-10">
        <Link href="/" className="font-grotesk text-[13px] font-medium tracking-[0.42em]" aria-label="SoftDrake home">
          SOFTDRAKE
        </Link>
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} className="font-grotesk text-[12px] opacity-80 transition-opacity hover:opacity-100">
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 font-grotesk text-[12px]"
          aria-label={`Open bag, ${count} items`}
          data-testid="home-bag"
        >
          Bag
          <span
            data-bag-anchor
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full border font-mono-home text-[10px] transition-colors duration-300",
              count > 0
                ? dark
                  ? "border-paper bg-paper text-ink"
                  : "border-ink bg-ink text-paper"
                : dark
                  ? "border-paper/60"
                  : "border-ink/40",
            )}
          >
            {count}
          </span>
        </button>
      </div>
    </header>
  );
}
