"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Magnetic, SplitReveal } from "@/components/store/motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function HomeHero({ image, title, subtitle, eyebrow }: { image: string; title: string; subtitle: string; eyebrow: string }) {
  const ref = React.useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, reduce ? 1 : 0]);

  return (
    <section ref={ref} className="relative -mt-16 h-[100svh] min-h-[620px] overflow-hidden bg-ink text-paper lg:-mt-[72px]" data-testid="home-hero">
      <motion.div className="absolute inset-0" style={{ y }}>
        <motion.div className="absolute inset-0" initial={{ scale: 1.14 }} animate={{ scale: 1 }} transition={{ duration: 2.6, ease: EASE }}>
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover object-[50%_30%]" />
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/65" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-transparent" />
      <motion.div style={{ opacity: fade }} className="relative mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-14 sm:px-10 sm:pb-20">
        <motion.p className="eyebrow text-paper/80" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: EASE }}>
          {eyebrow}
        </motion.p>
        <SplitReveal text={title} delay={0.4} className="mt-5 max-w-5xl font-serif text-[clamp(3.4rem,10vw,10rem)] leading-[0.9]" />
        <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <motion.p className="max-w-md text-[15px] leading-relaxed text-paper/80" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9, ease: EASE }}>
            {subtitle}
          </motion.p>
          <motion.div className="flex gap-2 sm:gap-3" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.9, ease: EASE }}>
            <Magnetic>
              <Link href="/shop" className="group inline-flex h-12 items-center gap-3 bg-paper px-6 sm:h-14 sm:px-8 text-[12px] font-medium uppercase tracking-[0.18em] text-ink transition-colors hover:bg-white" data-testid="hero-shop">
                Shop<span className="hidden sm:inline"> the collection</span> <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/shop?category=jackets" className="inline-flex h-12 items-center border border-paper/40 px-6 sm:h-14 sm:px-8 text-[12px] font-medium uppercase tracking-[0.18em] text-paper backdrop-blur-sm transition-colors hover:border-paper hover:bg-paper/10">
                Outerwear
              </Link>
            </Magnetic>
          </motion.div>
        </div>
      </motion.div>
      <motion.div
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-paper/60 lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
      >
        Scroll
        <span className="relative h-10 w-px overflow-hidden bg-paper/25">
          <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-paper" animate={{ y: ["-100%", "200%"] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }} />
        </span>
      </motion.div>
    </section>
  );
}
