import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[2px] border border-line bg-cream p-6 shadow-[0_1px_2px_rgba(30,59,47,0.05)]", className)} {...props} />;
}

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center rounded-[2px] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider", className)} {...props} />;
}
