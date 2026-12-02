import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonBase = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[2px] text-sm font-semibold tracking-[0.01em] transition-all duration-500 ease-luxe disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-ink text-paper hover:bg-ink-deep",
        accent: "bg-paper text-ink hover:bg-cream",
        outline: "border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
        ghost: "hover:bg-ink/5",
        link: "underline-offset-4 hover:underline px-0",
        danger: "bg-rose-600 text-white hover:bg-rose-700 in-[.admin]:bg-[#8C3B24] in-[.admin]:hover:bg-[#6F2E1C]",
      },
      size: {
        default: "h-12 px-7 in-[.admin]:h-10 in-[.admin]:px-5",
        sm: "h-9 px-4 text-xs",
        lg: "h-14 px-9 text-[15px]",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

/** cva + tailwind-merge so a passed className can override variant colours. */
export function buttonVariants(props?: VariantProps<typeof buttonBase> & { className?: string }) {
  const { className, ...variants } = props ?? {};
  return cn(buttonBase(variants), className);
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonBase> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
