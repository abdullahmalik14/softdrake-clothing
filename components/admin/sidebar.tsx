"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { BarChart3, Boxes, ExternalLink, FolderTree, LogOut, Menu, Settings, ShoppingCart, Users, X } from "lucide-react";
import { logout } from "@/app/actions/admin-auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ brand, email, pendingCount }: { brand: string; email: string; pendingCount: number }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [lastPath, setLastPath] = React.useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  const current = NAV.find((n) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href)));

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-ink/10 px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-ink font-serif text-sm italic text-paper">{brand.slice(0, 1).toLowerCase()}</span>
        <div className="leading-tight">
          <div className="font-serif text-lg italic leading-none">{brand.toLowerCase()}</div>
          <div className="text-[11px] text-muted">Admin · CRM</div>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        <p className="px-3 pb-2 pt-2 text-[11px] font-medium text-muted">Store</p>
        {NAV.map((n) => {
          const active = n === current;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex h-10 items-center gap-3 rounded-[2px] px-3 text-sm transition-colors",
                active ? "bg-ink/[0.06] font-medium text-ink" : "text-ink/65 hover:bg-ink/[0.04] hover:text-ink",
              )}
            >
              <n.icon className="h-4 w-4" />
              <span className="flex-1">{n.label}</span>
              {n.href === "/admin/orders" && pendingCount > 0 && (
                <span className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-paper">{pendingCount}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t border-ink/10 p-3 text-sm">
        <Link href="/" target="_blank" className="flex h-10 items-center gap-3 rounded-[2px] px-3 text-ink/65 hover:bg-ink/[0.04] hover:text-ink">
          <ExternalLink className="h-4 w-4" /> View store
        </Link>
        <form action={logout}>
          <button className="flex h-10 w-full items-center gap-3 rounded-[2px] px-3 text-ink/65 hover:bg-ink/[0.04] hover:text-ink">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>
        <div className="mt-2 flex items-center gap-3 rounded-[2px] border border-ink/10 p-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] bg-stone text-xs font-semibold uppercase">{email.slice(0, 2)}</span>
          <span className="min-w-0 truncate text-xs text-ink/70">{email}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-ink/10 bg-cream lg:block">{content}</aside>
      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-ink/10 bg-cream px-3 backdrop-blur lg:hidden" data-testid="admin-topbar">
        <button onClick={() => setOpen(true)} aria-label="Open admin menu" className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-ink/10">
          <Menu className="h-4 w-4" />
        </button>
        <span className="text-sm font-medium">{current?.label ?? "Admin"}</span>
        <span className="ml-auto text-xs font-semibold tracking-[0.18em]">{brand}</span>
      </div>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-cream shadow-2xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <button className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-[2px]" onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-4 w-4" />
              </button>
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
