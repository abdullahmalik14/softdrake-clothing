"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { site } from "@/lib/config";
import { cartCount, useCart } from "@/lib/cart-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

export function Header({ categories, announcement }: { categories: { name: string; slug: string }[]; announcement: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [menu, setMenu] = React.useState(false);
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;
  const onDark = pathname === "/" && !scrolled;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenu(false);
  }

  const nav = [{ name: "Shop all", slug: "" }, ...categories.slice(0, 5)];

  return (
    <>
      {announcement && (
        <div className="relative z-50 overflow-hidden bg-[color:var(--color-accent)] py-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[color:var(--color-accent-ink)]">
          {announcement}
        </div>
      )}
      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-500",
          onDark ? "bg-transparent text-paper" : "border-b border-ink/10 bg-paper/85 text-ink backdrop-blur-xl",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
          <button className="lg:hidden" aria-label="Open menu" onClick={() => setMenu(true)}>
            <Menu className="h-5 w-5" />
          </button>
          <nav className="hidden items-center gap-7 text-[13px] font-medium tracking-wide lg:flex">
            {nav.map((c) => {
              const href = c.slug ? `/shop?category=${c.slug}` : "/shop";
              return (
                <Link key={c.name} href={href} className="group relative py-1">
                  {c.name}
                  <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-current transition-all duration-300 group-hover:w-full" />
                </Link>
              );
            })}
          </nav>
          <Link href="/" className="absolute left-1/2 -translate-x-1/2 text-center leading-none">
            <span className="block text-lg font-extrabold tracking-[0.34em] sm:text-xl">{site.brand.logoText}</span>
            <span className="block text-[9px] font-semibold tracking-[0.6em] text-[color:var(--color-accent)]">{site.brand.logoSubText}</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/track" className="hidden text-[13px] font-medium sm:block">
              Track order
            </Link>
            <Link href="/shop" aria-label="Search" className="hidden sm:block">
              <Search className="h-5 w-5" />
            </Link>
            <button aria-label="Open cart" onClick={() => setOpen(true)} className="relative" data-testid="cart-button">
              <ShoppingBag className="h-5 w-5" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[color:var(--color-accent)] px-1 text-[10px] font-bold text-[color:var(--color-accent-ink)]"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-50 bg-ink text-paper lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex h-16 items-center justify-between px-5">
              <span className="font-extrabold tracking-[0.34em]">{site.brand.logoText}</span>
              <button aria-label="Close menu" onClick={() => setMenu(false)}>
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="mt-8 flex flex-col gap-2 px-6">
              {[...nav, { name: "Track order", slug: "__track" }].map((c, i) => (
                <motion.div key={c.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                  <Link
                    href={c.slug === "__track" ? "/track" : c.slug ? `/shop?category=${c.slug}` : "/shop"}
                    className="block py-2 font-serif text-4xl"
                  >
                    {c.name}
                  </Link>
                </motion.div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
