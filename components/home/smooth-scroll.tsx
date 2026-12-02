"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let instance: Lenis | null = null;
/** The page's Lenis instance (null with reduced motion or before mount). */
export const getLenis = () => instance;

/** Scrolls to a y position through Lenis when it runs, natively otherwise. */
export function scrollToY(y: number, duration = 1.1) {
  if (instance) instance.scrollTo(y, { duration, force: true });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

export function setScrollLocked(locked: boolean) {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/** Lenis smooth scrolling driven by the GSAP ticker so ScrollTrigger pins stay in sync. */
export function SmoothScroll() {
  useEffect(() => {
    const html = document.documentElement;
    html.style.scrollBehavior = "auto";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        html.style.scrollBehavior = "";
      };
    }
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), touchMultiplier: 1.4 });
    instance = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
      html.style.scrollBehavior = "";
      html.style.overflow = "";
    };
  }, []);
  return null;
}
