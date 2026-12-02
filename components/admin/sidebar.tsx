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
    <div className="flex h-full flex-col bg-[color:var(--admin-deep)] text-[#F4ECD8]">
      <div className="flex h-[88px] items-center px-6">
        <Link href="/admin" className="block leading-none">
          <span className="font-sans text-[28px] font-medium tracking-tight">softdrake</span>
          <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.22em] text-[#F4ECD8]/55">Atelier desk</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 px-3 pt-2">
        <p className="px-3 pb-3 pt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F4ECD8]/40">House</p>
        {NAV.map((n) => {
          const active = n === current;
          return (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex h-11 items-center gap-3 px-3 text-[13px] transition-colors",
                active ? "bg-[#F4ECD8] font-medium text-[#1E3B2F]" : "text-[#F4ECD8]/75 hover:bg-white/5 hover:text-[#F4ECD8]",
              )}
            >
              <n.icon className="h-4 w-4" strokeWidth={1.6} />
              <span className="flex-1">{n.label}</span>
              {n.href === "/admin/orders" && pendingCount > 0 && (
                <span className={cn("min-w-5 px-1.5 py-0.5 text-center text-[10px] font-semibold tabular-nums", active ? "bg-[#1E3B2F] text-[#F4ECD8]" : "bg-[#B85C38] text-[#F4ECD8]")}>
                  {pendingCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-0.5 border-t border-[#F4ECD8]/10 p-3 text-[13px]">
        <Link href="/" target="_blank" className="flex h-11 items-center gap-3 px-3 text-[#F4ECD8]/70 hover:text-[#F4ECD8]">
          <ExternalLink className="h-4 w-4" strokeWidth={1.6} /> View the store
        </Link>
        <form action={logout}>
          <button className="flex h-11 w-full items-center gap-3 px-3 text-[#F4ECD8]/70 hover:text-[#F4ECD8]">
            <LogOut className="h-4 w-4" strokeWidth={1.6} /> Sign out
          </button>
        </form>
        <div className="mt-2 flex items-center gap-3 px-3 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#F4ECD8] text-[11px] font-semibold uppercase text-[#1E3B2F]">{email.slice(0, 2)}</span>
          <span className="min-w-0 truncate text-[12px] text-[#F4ECD8]/70">{email}</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{content}</aside>
      <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[color:var(--admin-line)] bg-[color:var(--admin-bg)] px-3 lg:hidden" data-testid="admin-topbar">
        <button onClick={() => setOpen(true)} aria-label="Open admin menu" className="flex h-10 w-10 items-center justify-center border border-[color:var(--admin-line)] bg-[color:var(--admin-panel)]">
          <Menu className="h-4 w-4" />
        </button>
        <span className="font-sans text-lg italic">{current?.label ?? "Dashboard"}</span>
        <span className="ml-auto text-[10px] font-semibold uppercase tracking-[0.18em]">{brand}</span>
      </div>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div className="absolute inset-0 bg-[#162C23]/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-[8px_0_30px_rgba(22,44,35,0.25)]"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <button className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center text-[#F4ECD8]" onClick={() => setOpen(false)} aria-label="Close">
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
