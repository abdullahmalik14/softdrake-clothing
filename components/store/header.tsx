"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Menu, Search, X } from "lucide-react";
import { site } from "@/lib/config";
import { cartCount, useCart } from "@/lib/cart-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

export type NavCategory = { name: string; slug: string; image: string; description: string };

const EASE = [0.22, 1, 0.36, 1] as const;

function AnnouncementBar({ messages }: { messages: string[] }) {
  const [i, setI] = React.useState(0);
  React.useEffect(() => {
    if (messages.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % messages.length), 4200);
    return () => clearInterval(t);
  }, [messages.length]);
  if (!messages.length) return null;
  return (
    <div className="relative z-50 flex h-9 items-center justify-center overflow-hidden bg-ink px-4 text-paper">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={i}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="truncate text-[11px] font-medium uppercase tracking-[0.2em]"
        >
          {messages[i]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("block text-center leading-none", className)} aria-label={`${site.brand.name} home`}>
      <span className="block text-[17px] font-semibold tracking-[0.42em] sm:text-[19px]">{site.brand.logoText}</span>
      <span className="mt-1 block text-[8.5px] font-medium tracking-[0.62em] opacity-70">{site.brand.logoSubText}</span>
    </Link>
  );
}

function SearchOverlay({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: NavCategory[] }) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 150);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-label="Search"
            className="fixed inset-x-0 top-0 z-[61] bg-paper text-ink shadow-2xl"
            initial={{ y: "-100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div className="mx-auto max-w-[1400px] px-5 pb-10 pt-6 sm:px-10">
              <div className="flex items-center justify-between">
                <span className="eyebrow text-muted">Search</span>
                <button onClick={onClose} aria-label="Close search" className="-mr-2 flex h-11 w-11 items-center justify-center">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = inputRef.current?.value.trim() ?? "";
                  onClose();
                  router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
                }}
                className="mt-4 flex items-center gap-4 border-b border-ink/15 pb-4"
              >
                <Search className="h-6 w-6 shrink-0 text-muted" />
                <input
                  ref={inputRef}
                  name="q"
                  placeholder="Search jackets, hoodies, knitwear…"
                  aria-label="Search products"
                  className="w-full bg-transparent font-serif text-3xl placeholder:text-ink/30 focus:outline-none sm:text-5xl"
                />
                <button type="submit" aria-label="Search" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-paper">
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="eyebrow mr-2 text-muted">Popular</span>
                {categories.map((c) => (
                  <Link key={c.slug} href={`/shop?category=${c.slug}`} onClick={onClose} className="rounded-full border border-ink/15 px-4 py-2 text-sm transition hover:border-ink hover:bg-ink hover:text-paper">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function MegaMenu({ categories, onNavigate }: { categories: NavCategory[]; onNavigate: () => void }) {
  const features = categories.filter((c) => c.image).slice(0, 3);
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="absolute inset-x-0 top-full border-b border-ink/10 bg-paper text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)]"
      data-testid="mega-menu"
    >
      <div className="mx-auto grid max-w-[1400px] grid-cols-12 gap-10 px-10 py-10">
        <div className="col-span-3">
          <p className="eyebrow text-muted">Categories</p>
          <ul className="mt-5 space-y-1.5">
            <li>
              <Link href="/shop" onClick={onNavigate} className="group flex items-center justify-between py-1 font-serif text-[28px] leading-tight">
                Shop all <ArrowRight className="h-4 w-4 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </li>
            {categories.map((c, i) => (
              <motion.li key={c.slug} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i, duration: 0.4, ease: EASE }}>
                <Link href={`/shop?category=${c.slug}`} onClick={onNavigate} className="group flex items-center justify-between py-1 font-serif text-[28px] leading-tight text-ink/80 transition hover:text-ink">
                  {c.name}
                  <ArrowRight className="h-4 w-4 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
        <div className="col-span-9 grid grid-cols-3 gap-5">
          {features.map((c, i) => (
            <motion.div key={c.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.06, duration: 0.5, ease: EASE }}>
              <Link href={`/shop?category=${c.slug}`} onClick={onNavigate} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                  <Image src={c.image} alt={c.name} fill sizes="22vw" className="object-cover transition-transform duration-[1.2s] ease-luxe group-hover:scale-[1.06]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between text-paper">
                    <span className="font-serif text-2xl">{c.name}</span>
                    <ArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </div>
                <p className="mt-3 text-sm text-muted">{c.description}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function MobileMenu({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: NavCategory[] }) {
  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);
  const links = [{ name: "Shop all", href: "/shop" }, ...categories.map((c) => ({ name: c.name, href: `/shop?category=${c.slug}` }))];
  const socials = Object.entries(site.social).filter(([, u]) => u);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex flex-col bg-paper text-ink lg:hidden"
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ duration: 0.55, ease: EASE }}
          role="dialog"
          aria-label="Menu"
          data-testid="mobile-menu"
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-ink/10 px-3">
            <button onClick={onClose} aria-label="Close menu" className="flex h-12 w-12 items-center justify-center">
              <X className="h-6 w-6" />
            </button>
            <Logo />
            <span className="w-12" />
          </div>
          <nav className="flex-1 overflow-y-auto px-6 pb-10 pt-6">
            <ul>
              {links.map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease: EASE }}>
                  <Link href={l.href} onClick={onClose} className="flex min-h-14 items-center justify-between border-b border-ink/10 font-serif text-[34px] leading-none">
                    {l.name}
                    <ArrowRight className="h-5 w-5 text-muted" />
                  </Link>
                </motion.li>
              ))}
            </ul>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="no-scrollbar -mx-6 mt-8 flex gap-3 overflow-x-auto px-6">
              {categories.filter((c) => c.image).map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} onClick={onClose} className="relative aspect-[3/4] w-36 shrink-0 overflow-hidden bg-stone">
                  <Image src={c.image} alt={c.name} fill sizes="144px" className="object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute bottom-3 left-3 text-sm font-medium text-paper">{c.name}</span>
                </Link>
              ))}
            </motion.div>
            <div className="mt-8 space-y-1 text-[15px]">
              <Link href="/about" onClick={onClose} className="flex min-h-12 items-center">The house</Link>
              <Link href="/size-guide" onClick={onClose} className="flex min-h-12 items-center">Size guide</Link>
              <Link href="/shipping" onClick={onClose} className="flex min-h-12 items-center">Shipping</Link>
              <Link href="/contact" onClick={onClose} className="flex min-h-12 items-center">Contact</Link>
              <Link href="/track" onClick={onClose} className="flex min-h-12 items-center">Track your order</Link>
              <a href={`mailto:${site.contact.email}`} className="flex min-h-12 items-center">{site.contact.email}</a>
              <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className="flex min-h-12 items-center">{site.contact.phone}</a>
            </div>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-5 text-xs uppercase tracking-[0.2em] text-muted">
                {socials.map(([n, u]) => (
                  <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>
                ))}
              </div>
            )}
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Header({ categories, announcements }: { categories: NavCategory[]; announcements: string[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobile, setMobile] = React.useState(false);
  const [mega, setMega] = React.useState(false);
  const [search, setSearch] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;

  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobile(false);
    setMega(false);
  }

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overHero = pathname === "/" && !scrolled && !mega && !hovered;
  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(false), 160);
  };

  const navLink = "relative py-2 text-[13px] font-medium tracking-[0.04em] after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-luxe hover:after:scale-x-100";

  return (
    <>
      <AnnouncementBar messages={announcements} />
      <header
        className={cn(
          "sticky top-0 z-50 transition-[background-color,color,border-color,backdrop-filter] duration-500 ease-luxe",
          overHero ? "border-b border-transparent bg-transparent text-paper" : "border-b border-ink/10 bg-paper/85 text-ink backdrop-blur-xl backdrop-saturate-150",
        )}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          scheduleClose();
        }}
        data-testid="site-header"
      >
        <div className="mx-auto grid h-16 max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-6 lg:h-[72px] lg:px-10">
          <div className="flex items-center">
            <button className="flex h-12 w-12 items-center justify-center lg:hidden" aria-label="Open menu" onClick={() => setMobile(true)} data-testid="mobile-menu-button">
              <Menu className="h-[22px] w-[22px]" strokeWidth={1.5} />
            </button>
            <button className="flex h-12 w-10 items-center justify-center lg:hidden" aria-label="Search" onClick={() => setSearch(true)}>
              <Search className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <nav className="hidden items-center gap-8 lg:flex">
              <button
                className={cn(navLink, mega && "after:scale-x-100")}
                onMouseEnter={openMega}
                onFocus={openMega}
                onClick={() => setMega((m) => !m)}
                aria-expanded={mega}
                data-testid="mega-trigger"
              >
                Shop
              </button>
              <Link href="/shop?sort=new" className={navLink} onMouseEnter={scheduleClose}>New in</Link>
              <Link href="/shop?category=jackets" className={navLink} onMouseEnter={scheduleClose}>Outerwear</Link>
              <Link href="/shop?category=knitwear" className={navLink} onMouseEnter={scheduleClose}>Knitwear</Link>
              <Link href="/about" className={navLink} onMouseEnter={scheduleClose}>The house</Link>
            </nav>
          </div>
          <Logo />
          <div className="flex items-center justify-end gap-1 lg:gap-7">
            <Link href="/track" className={cn(navLink, "hidden lg:block")}>Track order</Link>
            <button className={cn(navLink, "hidden items-center gap-2 lg:flex")} onClick={() => setSearch(true)} aria-label="Search">
              Search
            </button>
            <button aria-label={`Open bag, ${count} items`} onClick={() => setOpen(true)} className="relative flex h-12 items-center gap-2 px-2 lg:px-0" data-testid="cart-button">
              <span className={cn(navLink, "hidden lg:inline")}>Bag</span>
              <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] lg:hidden" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path d="M5 8h14l-1.2 12H6.2L5 8Z" />
                <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
              </svg>
              <span className="relative inline-flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-full bg-current px-1.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={count}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className={cn("text-[10px] font-semibold tabular-nums", overHero ? "text-ink" : "text-paper")}
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>
          </div>
        </div>
        <div className="hidden lg:block" onMouseEnter={openMega} onMouseLeave={scheduleClose}>
          <AnimatePresence>{mega && <MegaMenu categories={categories} onNavigate={() => setMega(false)} />}</AnimatePresence>
        </div>
      </header>
      <SearchOverlay open={search} onClose={() => setSearch(false)} categories={categories} />
      <MobileMenu open={mobile} onClose={() => setMobile(false)} categories={categories} />
    </>
  );
}
