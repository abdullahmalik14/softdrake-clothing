import gsap from "gsap";

/** The bag/cart count badge the flying image aims at. Present on both home and store headers. */
export function bagAnchor(): HTMLElement | null {
  return document.querySelector<HTMLElement>("[data-bag-anchor]");
}

export function bumpBag(anchor: HTMLElement | null = bagAnchor()) {
  if (!anchor) return;
  gsap.fromTo(anchor, { scale: 1.45 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
}

function imageFrom(source?: Element | null): HTMLImageElement | null {
  if (!source) return null;
  if (source instanceof HTMLImageElement) return source;
  return source.querySelector("img");
}

/** First on-screen element matching the selector, used to pick the visible product photo. */
export function visibleSource(selector = "[data-fly-source]"): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(selector);
  for (const n of nodes) {
    const r = n.getBoundingClientRect();
    const onScreen =
      r.width > 8 &&
      r.height > 8 &&
      r.bottom > 0 &&
      r.right > 0 &&
      r.left < window.innerWidth &&
      r.top < window.innerHeight;
    if (onScreen) return n;
  }
  return null;
}

/**
 * Clone the product photo (or the source node) and fly it into the bag icon.
 * Resolves when the flight finishes — or after a short wait if motion is reduced or a piece is missing.
 */
export function flyToBag(opts?: { source?: Element | null; src?: string | null }): Promise<void> {
  return new Promise((resolve) => {
    const anchor = bagAnchor();
    const img = imageFrom(opts?.source);
    const src = (opts?.src || img?.currentSrc || img?.src || "").trim();
    const from = (img ?? opts?.source ?? null) as Element | null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const done = () => resolve();

    if (!anchor || !from || reduce) {
      window.setTimeout(done, 350);
      return;
    }

    const a = from.getBoundingClientRect();
    const b = anchor.getBoundingClientRect();
    if (a.width < 2 || a.height < 2) {
      window.setTimeout(done, 350);
      return;
    }

    let clone: HTMLElement;
    if (src) {
      const el = document.createElement("img");
      el.src = src;
      el.alt = "";
      clone = el;
    } else {
      clone = from.cloneNode(true) as HTMLElement;
    }

    Object.assign(clone.style, {
      position: "fixed",
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`,
      zIndex: "9999",
      pointerEvents: "none",
      margin: "0",
      transformOrigin: "50% 50%",
    });
    document.body.appendChild(clone);

    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const tl = gsap.timeline({ onComplete: () => (clone.remove(), done()) });
    tl.to(clone, { x: dx, duration: 0.95, ease: "power2.inOut" }, 0.05)
      .to(clone, { y: dy, duration: 0.95, ease: "back.in(1.4)" }, 0.05)
      .to(clone, { scale: 24 / Math.max(a.height, 1), duration: 0.95, ease: "power2.in" }, 0.05)
      .to(clone, { opacity: 0.5, duration: 0.25 }, 0.8);
  });
}
