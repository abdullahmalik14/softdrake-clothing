import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { formatPrice, site } from "@/lib/config";
import { ORDER_STATUSES, STATUS_LABEL, isStatus } from "@/lib/order-status";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { cn } from "@/lib/utils";

export const metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && isStatus(sp.status) ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const where: Prisma.OrderWhereInput = {};
  if (status) where.status = status;
  if (q)
    where.OR = [
      { number: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { email: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { trackingNumber: { contains: q, mode: "insensitive" } },
    ];
  const [orders, counts] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { items: true } } } }),
    db.order.groupBy({ by: ["status"], _count: true }),
  ]);
  const total = counts.reduce((n, c) => n + c._count, 0);
  const tab = (s?: string) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    const str = p.toString();
    return `/admin/orders${str ? `?${str}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Orders" description="Confirm, pack, dispatch and track every order." />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        <Link href={tab()} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold", !status ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white")}>All · {total}</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={tab(s)} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold", status === s ? "border-ink bg-ink text-paper" : "border-ink/15 bg-white")}>
            {STATUS_LABEL[s]} · {counts.find((c) => c.status === s)?._count ?? 0}
          </Link>
        ))}
      </div>
      <form className="mb-4">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Search order #, name, phone, city, tracking…" className="h-11 w-full max-w-md rounded-full border border-ink/15 bg-white px-5 text-sm focus:border-ink focus:outline-none" />
      </form>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-sm" data-testid="orders-table">
          <thead className="text-left text-xs uppercase tracking-[0.12em] text-muted">
            <tr>
              <th className="px-6 py-4 font-medium">Order</th>
              <th className="px-3 py-4 font-medium">Customer</th>
              <th className="px-3 py-4 font-medium">Date</th>
              <th className="px-3 py-4 font-medium">Items</th>
              <th className="px-3 py-4 font-medium">Status</th>
              <th className="px-3 py-4 font-medium">Courier</th>
              <th className="px-6 py-4 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-ink/5 hover:bg-ink/[0.02]">
                <td className="px-6 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-semibold underline-offset-4 hover:underline">{o.number}</Link></td>
                <td className="px-3 py-3">{o.name}<div className="text-xs text-muted">{o.phone} · {o.city}</div></td>
                <td className="px-3 py-3 text-muted">{o.createdAt.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone, day: "2-digit", month: "short" })}</td>
                <td className="px-3 py-3">{o._count.items}</td>
                <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-3 py-3 text-xs">{o.courier || "—"}{o.trackingNumber && <div className="font-mono text-muted">{o.trackingNumber}</div>}</td>
                <td className="px-6 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={7} className="px-6 py-12 text-center text-muted">No orders found.</td></tr>}
          </tbody>
        </table>
      </Card>
    </>
  );
}
