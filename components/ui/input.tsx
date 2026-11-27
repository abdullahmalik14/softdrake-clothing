import * as React from "react";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-none in-[.admin]:rounded-lg border border-ink/15 bg-white/60 px-4 text-sm text-ink placeholder:text-muted transition focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-60";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(field, "h-12 in-[.admin]:h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(field, "min-h-24 py-3", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(field, "h-12 in-[.admin]:h-10 appearance-none pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-ink/60 in-[.admin]:text-xs in-[.admin]:normal-case in-[.admin]:tracking-normal in-[.admin]:text-ink/80", className)} {...props} />;
}

export function Checkbox({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="checkbox" className={cn("h-4 w-4 rounded accent-[var(--color-ink)]", className)} {...props} />;
}
