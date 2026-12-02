"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cartCount, useCart } from "@/lib/cart-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

const LINKS = [
  { label: "Rail", href: "/#rail" },
  { label: "Lookbook", href: "/lookbook" },
  { label: "Studio", href: "/the-house" },
];

/**
 * Fixed top bar for the home page. Solid butter-cream so page content never
 * shows through or overlaps the nav while scrolling.
 */
export function HomeNav() {
  const { items, setOpen } = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-[70] border-b border-ink/10 bg-paper text-ink"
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
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center md:hidden"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            data-testid="home-menu-button"
            onClick={() => setMenu((o) => !o)}
          >
            {menu ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          </button>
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
                count > 0 ? "border-ink bg-ink text-paper" : "border-ink/40",
              )}
            >
              {count}
            </span>
          </button>
        </div>
      </div>
      {menu && (
        <nav
          className="border-t border-ink/10 bg-paper px-6 pb-5 pt-2 md:hidden"
          aria-label="Mobile"
          data-testid="home-mobile-menu"
        >
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setMenu(false)}
              className="flex h-12 items-center font-grotesk text-[15px] text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
