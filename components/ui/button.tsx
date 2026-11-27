import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonBase = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-[12px] font-medium uppercase tracking-[0.16em] in-[.admin]:text-sm in-[.admin]:normal-case in-[.admin]:tracking-normal transition-all duration-500 ease-luxe disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-ink text-paper hover:bg-ink/85",
        accent: "bg-accent text-accent-ink hover:brightness-110",
        outline: "border border-ink/25 bg-transparent hover:border-ink hover:bg-ink hover:text-paper in-[.admin]:hover:bg-ink/5 in-[.admin]:hover:text-ink",
        ghost: "hover:bg-ink/5",
        link: "underline-offset-4 hover:underline px-0",
        danger: "bg-rose-600 text-white hover:bg-rose-700",
      },
      size: {
        default: "h-12 px-7 in-[.admin]:h-10 in-[.admin]:px-4 in-[.admin]:rounded-lg",
        sm: "h-9 px-4 text-[11px] in-[.admin]:rounded-md in-[.admin]:text-xs",
        lg: "h-14 px-10 in-[.admin]:rounded-lg",
        icon: "h-10 w-10 in-[.admin]:rounded-lg",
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
