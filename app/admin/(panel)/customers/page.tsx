import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice, site } from "@/lib/config";
import { Card, Badge } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/page-header";

export const metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const customers = await db.customer.findMany({
    where: q
      ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }, { email: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }, { tags: { has: q } }] }
      : undefined,
    include: { orders: { select: { total: true, status: true, createdAt: true } } },
    take: 300,
  });
  const rows = customers
    .map((c) => {
      const valid = c.orders.filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED");
      return {
        ...c,
        orderCount: c.orders.length,
        spend: valid.reduce((n, o) => n + o.total, 0),
        last: c.orders.reduce<Date | null>((d, o) => (!d || o.createdAt > d ? o.createdAt : d), null),
      };
    })
    .sort((a, b) => b.spend - a.spend);

  return (
    <>
      <PageHeader title="Customers" description="Your CRM — everyone who has ordered, with total spend and notes." />
      <form className="mb-4">
        <input name="q" defaultValue={q} placeholder="Search name, phone, email, city or exact tag…" className="h-11 w-full max-w-md rounded-full border border-ink/15 bg-white px-5 text-sm focus:border-ink focus:outline-none" />
      </form>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="text-left text-xs uppercase tracking-[0.12em] text-muted">
            <tr><th className="px-6 py-4 font-medium">Customer</th><th className="px-3 font-medium">City</th><th className="px-3 font-medium">Orders</th><th className="px-3 font-medium">Total spend</th><th className="px-3 font-medium">Last order</th><th className="px-6 font-medium">Tags</th></tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="border-t border-ink/5 hover:bg-ink/[0.02]">
                <td className="px-6 py-3"><Link href={`/admin/customers/${c.id}`} className="font-medium hover:underline">{c.name}</Link><div className="text-xs text-muted">{c.phone}{c.email && ` · ${c.email}`}</div></td>
                <td className="px-3">{c.city}</td>
                <td className="px-3">{c.orderCount}</td>
                <td className="px-3 font-semibold">{formatPrice(c.spend)}</td>
                <td className="px-3 text-muted">{c.last?.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone, day: "2-digit", month: "short", year: "numeric" }) ?? "—"}</td>
                <td className="px-6"><div className="flex flex-wrap gap-1">{c.tags.map((t) => <Badge key={t} className="bg-ink/5 text-ink">{t}</Badge>)}</div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-muted">No customers yet. They appear here after their first order.</td></tr>}
          </tbody>
        </table>
      </Card>
    </>
  );
}
