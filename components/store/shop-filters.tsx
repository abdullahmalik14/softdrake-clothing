"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function ShopFilters({ categories, sizes }: { categories: { name: string; slug: string }[]; sizes: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = React.useState(params.get("q") ?? "");
  const [pending, startTransition] = React.useTransition();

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
    <div className={cn("space-y-5 transition-opacity", pending && "opacity-60")}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search jackets, hoodies…"
            aria-label="Search products"
            className="h-11 w-full rounded-full border border-ink/15 bg-white/70 pl-11 pr-4 text-sm focus:border-ink focus:outline-none"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => update("sort", e.target.value === "new" ? null : e.target.value)}
          aria-label="Sort"
          className="h-11 rounded-full border border-ink/15 bg-white/70 px-4 text-sm focus:border-ink focus:outline-none"
        >
          <option value="new">Newest</option>
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {[{ name: "All", slug: "" }, ...categories].map((c) => (
          <button
            key={c.slug || "all"}
            onClick={() => update("category", c.slug || null)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition",
              active === c.slug ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs uppercase tracking-[0.14em] text-muted">Size</span>
        {sizes.map((s) => (
          <button
            key={s}
            onClick={() => update("size", size === s ? null : s)}
            className={cn("h-9 min-w-9 rounded-full border px-3 text-xs font-semibold transition", size === s ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink")}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
