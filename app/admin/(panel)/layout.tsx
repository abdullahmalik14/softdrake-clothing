import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pendingOrdersForAdmin } from "@/lib/admin-source";
import { site } from "@/lib/config";
import { AdminSidebar } from "@/components/admin/sidebar";

export const metadata: Metadata = { title: { default: "Admin", template: `%s · Admin` }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const pendingCount = await pendingOrdersForAdmin();
  return (
    <div className="admin min-h-screen bg-[color:var(--admin-bg)]">
      <AdminSidebar brand={site.brand.logoText} email={admin.email} pendingCount={pendingCount} />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-8 sm:py-10 lg:px-10">{children}</div>
      </div>
    </div>
  );
}
