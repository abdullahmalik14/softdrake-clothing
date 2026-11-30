"use client";

import { motion } from "motion/react";

/** Square confirmation mark — a short stroke draw, no circles or confetti. */
export function ConfirmedMark({ className }: { className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden
    >
      <svg viewBox="0 0 56 56" className="h-14 w-14 text-paper sm:h-16 sm:w-16" fill="none">
        <rect width="56" height="56" rx="2" className="fill-ink" />
        <motion.path
          d="M16 28.5 L24 36.5 L41 18.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </motion.div>
  );
}
