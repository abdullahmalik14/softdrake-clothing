import Link from "next/link";
import { customersForAdmin, isAdminDemo } from "@/lib/admin-source";
import { formatPrice, site } from "@/lib/config";
import { Badge } from "@/components/ui/card";
import { AdminCard, AdminSearch, DemoMark, EmptyState } from "@/components/admin/ui";
import { PageHeader } from "@/components/admin/page-header";

export const metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const rows = await customersForAdmin(q);

  return (
    <>
      <PageHeader title="Customers" description="Everyone who has ordered — spend, notes, and the next call." eyebrow="The book" />
      <DemoMark show={isAdminDemo()} />
      <AdminSearch defaultValue={q} placeholder="Search name, phone, email, city or exact tag…" />
      <AdminCard className="overflow-x-auto p-0">
        <table className="admin-table min-w-[700px]">
          <thead>
            <tr><th>Customer</th><th>City</th><th>Orders</th><th>Total spend</th><th>Last order</th><th>Tags</th></tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} >
                <td ><Link href={`/admin/customers/${c.id}`} className="font-medium hover:underline">{c.name}</Link><div className="text-xs text-muted">{c.phone}{c.email && ` · ${c.email}`}</div></td>
                <td >{c.city}</td>
                <td >{c.orderCount}</td>
                <td className="px-3 font-semibold">{formatPrice(c.spend)}</td>
                <td className="text-[color:var(--admin-muted)]">{c.last?.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone, day: "2-digit", month: "short", year: "numeric" }) ?? "—"}</td>
                <td ><div className="flex flex-wrap gap-1">{c.tags.map((t) => <Badge key={t} className="bg-ink/5 text-ink">{t}</Badge>)}</div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6}><EmptyState title="No customers yet." body="They appear here after their first order." /></td></tr>}
          </tbody>
        </table>
      </AdminCard>
    </>
  );
}
