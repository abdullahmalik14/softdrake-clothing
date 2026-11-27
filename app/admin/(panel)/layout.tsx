import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { site } from "@/lib/config";
import { AdminSidebar } from "@/components/admin/sidebar";

export const metadata: Metadata = { title: { default: "Admin", template: `%s · Admin` }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const pendingCount = await db.order.count({ where: { status: "PENDING" } }).catch(() => 0);
  return (
    <div className="min-h-screen bg-[#f6f4ef]">
      <AdminSidebar brand={site.brand.logoText} email={admin.email} pendingCount={pendingCount} />
      <div className="lg:pl-60">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</div>
      </div>
    </div>
  );
}
