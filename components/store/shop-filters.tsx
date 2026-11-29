"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function ShopFilters({ categories, sizes, count }: { categories: { name: string; slug: string }[]; sizes: string[]; count: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = React.useState(params.get("q") ?? "");
  const [pending, startTransition] = React.useTransition();
  const [sizeOpen, setSizeOpen] = React.useState(false);

  const update = React.useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      startTransition(() => router.push(`${pathname}?${next.toString()}`, { scroll: false }));
    },
    [params, pathname, router],
  );

  React.useEffect(() => {
    const t = setTimeout(() => {
      if ((params.get("q") ?? "") !== q) update("q", q || null);
    }, 350);
    return () => clearTimeout(t);
  }, [q, params, update]);

  const active = params.get("category") ?? "";
  const size = params.get("size") ?? "";
  const sort = params.get("sort") ?? "new";

  return (
    <div className={cn("sticky top-16 z-30 mt-12 border-y border-ink/10 bg-paper/90 backdrop-blur-xl transition-opacity lg:top-[72px]", pending && "opacity-70")} data-testid="shop-filters">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-5 sm:px-10">
        <div className="no-scrollbar -ml-1 flex min-w-0 flex-1 items-center gap-6 overflow-x-auto py-1">
          {[{ name: "All", slug: "" }, ...categories].map((c) => (
            <button
              key={c.slug || "all"}
              onClick={() => update("category", c.slug || null)}
              className={cn(
                "relative shrink-0 py-3.5 text-[12px] font-medium uppercase tracking-[0.14em] transition-colors",
                active === c.slug ? "text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-[2px] after:bg-ink" : "text-muted hover:text-ink",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="hidden shrink-0 items-center gap-6 md:flex">
          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-0 h-4 w-4 text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              aria-label="Search products"
              className="h-10 w-36 border-b border-transparent bg-transparent pl-6 text-sm transition-all focus:w-52 focus:border-ink focus:outline-none"
            />
          </label>
          <div className="relative">
            <button onClick={() => setSizeOpen((o) => !o)} className="flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.14em]" aria-expanded={sizeOpen}>
              Size{size ? `: ${size}` : ""} <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", sizeOpen && "rotate-180")} />
            </button>
            {sizeOpen && (
              <div className="absolute right-0 top-full mt-3 flex w-56 flex-wrap gap-1 rounded-[2px] border border-line bg-cream p-2 shadow-xl">
                {sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      update("size", size === s ? null : s);
                      setSizeOpen(false);
                    }}
                    className={cn("h-9 min-w-10 rounded-[2px] border px-2 text-xs font-medium", size === s ? "border-ink bg-ink text-paper" : "border-ink/10 hover:border-ink")}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
          <label className="relative flex items-center">
            <select
              value={sort}
              onChange={(e) => update("sort", e.target.value === "new" ? null : e.target.value)}
              aria-label="Sort"
              className="appearance-none bg-transparent pr-5 text-[12px] font-medium uppercase tracking-[0.14em] focus:outline-none"
            >
              <option value="new">Newest</option>
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5" />
          </label>
          <span className="text-[12px] text-muted tabular-nums">{count} {count === 1 ? "piece" : "pieces"}</span>
        </div>
      </div>
      {/* mobile row */}
      <div className="flex items-center gap-3 border-t border-ink/10 px-5 py-2 md:hidden">
        <label className="relative flex flex-1 items-center">
          <Search className="pointer-events-none absolute left-0 h-4 w-4 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search products" className="h-10 w-full bg-transparent pl-6 text-sm focus:outline-none" />
          {q && (
            <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-0 p-2">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <select value={size} onChange={(e) => update("size", e.target.value || null)} aria-label="Size" className="h-10 bg-transparent text-[12px] uppercase tracking-[0.12em] focus:outline-none">
          <option value="">Size</option>
          {sizes.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select value={sort} onChange={(e) => update("sort", e.target.value === "new" ? null : e.target.value)} aria-label="Sort" className="h-10 bg-transparent text-[12px] uppercase tracking-[0.12em] focus:outline-none">
          <option value="new">Newest</option>
          <option value="featured">Featured</option>
          <option value="price-asc">Price ↑</option>
          <option value="price-desc">Price ↓</option>
          <option value="name">A–Z</option>
        </select>
      </div>
    </div>
  );
}
