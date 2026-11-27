"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Boxes, FolderTree, LogOut, Menu, Settings, ShoppingCart, Store, Users, X } from "lucide-react";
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

  const content = (
    <div className="flex h-full flex-col">
      <div className="px-6 py-6">
        <div className="text-sm font-extrabold tracking-[0.3em]">{brand}</div>
        <div className="text-[9px] font-semibold tracking-[0.5em] text-[color:var(--color-accent)]">ADMIN · CRM</div>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((n) => {
          const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition", active ? "bg-paper text-ink" : "text-paper/70 hover:bg-paper/10 hover:text-paper")}>
              <n.icon className="h-4 w-4" />
              <span className="flex-1">{n.label}</span>
              {n.href === "/admin/orders" && pendingCount > 0 && (
                <span className="rounded-full bg-[color:var(--color-accent)] px-2 text-[10px] font-bold text-[color:var(--color-accent-ink)]">{pendingCount}</span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-paper/10 p-3 text-sm">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-paper/70 hover:bg-paper/10 hover:text-paper">
          <Store className="h-4 w-4" /> View store
        </Link>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-paper/70 hover:bg-paper/10 hover:text-paper">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>
        <p className="truncate px-3 pt-2 text-xs text-paper/40">{email}</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 bg-ink text-paper lg:block">{content}</aside>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ink px-4 text-paper lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open admin menu"><Menu className="h-5 w-5" /></button>
        <span className="text-xs font-extrabold tracking-[0.3em]">{brand} ADMIN</span>
        <span className="w-5" />
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-ink text-paper">
            <button className="absolute right-3 top-5 text-paper" onClick={() => setOpen(false)} aria-label="Close"><X className="h-5 w-5" /></button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
