import gsap from "gsap";

/** The bag/cart count badge the flying image aims at. Present on both home and store headers. */
export function bagAnchor(): HTMLElement | null {
  return document.querySelector<HTMLElement>("[data-bag-anchor]");
}

export function bumpBag(anchor: HTMLElement | null = bagAnchor()) {
  if (!anchor) return;
  gsap.fromTo(anchor, { scale: 1.45 }, { scale: 1, duration: 0.6, ease: "back.out(3)" });
}

/** Opacity of an element including faded ancestors up to `root`. */
function stackedOpacity(el: Element, root: Element): number {
  let op = 1;
  let node: HTMLElement | null = el as HTMLElement;
  while (node) {
    op *= Number(getComputedStyle(node).opacity);
    if (node === root) break;
    node = node.parentElement;
  }
  return op;
}

/**
 * The photo the shopper actually sees inside `source`.
 * On product cards the hover/alternate <img> sits on top; the first <img> is
 * often the hidden main shot, so "querySelector('img')" is the wrong picture.
 */
function imageFrom(source?: Element | null): HTMLImageElement | null {
  if (!source) return null;
  if (source instanceof HTMLImageElement) return source;
  const imgs = [...source.querySelectorAll("img")];
  if (!imgs.length) return null;
  let best: HTMLImageElement | null = null;
  let bestOp = -1;
  for (const img of imgs) {
    const r = img.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const op = stackedOpacity(img, source);
    // Later DOM nodes are painted on top; prefer the topmost visible image.
    if (op > bestOp + 0.02 || (Math.abs(op - bestOp) <= 0.02 && op > 0.05)) {
      bestOp = op;
      best = img;
    }
  }
  return best;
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
 * Clone the product photo the shopper sees and fly it into the bag icon,
 * starting from that photo's on-screen box. Resolves when the flight
 * finishes — or after a short wait if motion is reduced or a piece is missing.
 */
export function flyToBag(opts?: { source?: Element | null; src?: string | null }): Promise<void> {
  return new Promise((resolve) => {
    const anchor = bagAnchor();
    const img = imageFrom(opts?.source);
    // Prefer the visible <img> currentSrc. item.image is only a fallback —
    // on a hovered card it is often the photo underneath, not the one on screen.
    const src = (img?.currentSrc || img?.src || opts?.src || "").trim();
    const frame =
      opts?.source && !(opts.source instanceof HTMLImageElement) ? opts.source : (img ?? opts?.source ?? null);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const done = () => resolve();

    if (!anchor || !frame || reduce) {
      window.setTimeout(done, 350);
      return;
    }

    const a = frame.getBoundingClientRect();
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
      const fit = img ? getComputedStyle(img) : null;
      el.style.objectFit = fit?.objectFit && fit.objectFit !== "fill" ? fit.objectFit : "cover";
      el.style.objectPosition = fit?.objectPosition || "center";
      clone = el;
    } else {
      clone = frame.cloneNode(true) as HTMLElement;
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
      padding: "0",
      border: "none",
      transformOrigin: "50% 50%",
    });
    clone.setAttribute("data-fly-clone", "");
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
