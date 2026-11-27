"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ClothingRailHero, { type RailGarment } from "@/components/ui/product-rail-gallery";
import { buttonVariants } from "@/components/ui/button";

export type WinterRailItem = RailGarment & { href: string };

/**
 * Homepage hero: the 21st.dev ClothingRailHero fed with live products.
 * The rail itself has no per-item links, so this wrapper watches which piece
 * is turned to the front (data-active) / opened in the detail view
 * (onOpenChange) and shows a "View product" link for it.
 */
export function WinterRail({ items, caption }: { items: WinterRailItem[]; caption: string }) {
  const ref = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState<number | null>(null);
  const [open, setOpen] = React.useState<number | null>(null);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const read = () => {
      const v = node.getAttribute("data-active");
      setActive(v === null || v === "" ? null : Number(v));
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(node, { attributes: true, attributeFilter: ["data-active"] });
    return () => mo.disconnect();
  }, []);

  // The rail changes height a little as pieces are lifted / autoplay pauses.
  // Hold the tallest height seen (per width) so content below never jumps.
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    let width = 0;
    let max = 0;
    const ro = new ResizeObserver(() => {
      const w = Math.round(el.clientWidth);
      if (w !== width) {
        width = w;
        max = 0;
        el.style.minHeight = "";
      }
      const h = Math.ceil((el.firstElementChild as HTMLElement | null)?.getBoundingClientRect().height ?? 0);
      if (h > max) {
        max = h;
        el.style.minHeight = `${h}px`;
      }
    });
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  const current = active !== null ? items[active] : null;
  const opened = open !== null ? items[open] : null;

  return (
    <div ref={box}>
      <ClothingRailHero
        ref={ref}
        items={items}
        hanger="wood"
        caption={caption}
        autoplay
        interval={2800}
        onOpenChange={setOpen}
        labels={{ front: "Front", back: "Back", close: "Close", show: "Show" }}
        className="bg-transparent!"
        action={
          <div className="flex min-h-[7.75rem] flex-wrap content-start items-start justify-center gap-3 sm:min-h-14">
            {current ? (
              <Link href={current.href} className={buttonVariants({ size: "lg", className: "bg-paper text-ink hover:bg-paper/85" })} data-testid="rail-view-product">
                View {current.name.split(" · ")[0]} · {current.tag} <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : null}
            <Link href="/shop" className={buttonVariants({ variant: current ? "outline" : "accent", size: "lg", className: current ? "border-paper/30 text-paper hover:bg-paper hover:text-ink" : "bg-paper text-ink hover:bg-paper/85" })}>
              Shop the collection <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        }
      />
      {opened &&
        createPortal(
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
            <Link
              href={opened.href}
              className={buttonVariants({ size: "lg", className: "pointer-events-auto shadow-2xl" })}
              data-testid="rail-detail-link"
            >
              View product · {opened.tag} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>,
          document.body,
        )}
    </div>
  );
}
