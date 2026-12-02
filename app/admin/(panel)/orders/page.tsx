import Link from "next/link";
import { ordersForAdmin, isAdminDemo } from "@/lib/admin-source";
import { formatPrice, site } from "@/lib/config";
import { ORDER_STATUSES, STATUS_LABEL, isStatus } from "@/lib/order-status";
import { PageHeader } from "@/components/admin/page-header";
import { AdminCard, AdminSearch, DemoMark, EmptyState } from "@/components/admin/ui";
import { StatusBadge } from "@/components/admin/status-badge";
import { cn } from "@/lib/utils";

export const metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" && isStatus(sp.status) ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const { orders, counts, total } = await ordersForAdmin(status, q);
  const tab = (s?: string) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    const str = p.toString();
    return `/admin/orders${str ? `?${str}` : ""}`;
  };

  return (
    <>
      <PageHeader title="Orders" description="Confirm, pack, dispatch and track every ticket on the desk." eyebrow="Incoming" />
      <DemoMark show={isAdminDemo()} />
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        <Link href={tab()} className={cn("shrink-0 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]", !status ? "bg-[color:var(--admin-ink)] text-[#F4ECD8]" : "border border-[color:var(--admin-line)] bg-[color:var(--admin-panel)]")}>
          All · {total}
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={tab(s)} className={cn("shrink-0 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]", status === s ? "bg-[color:var(--admin-ink)] text-[#F4ECD8]" : "border border-[color:var(--admin-line)] bg-[color:var(--admin-panel)]")}>
            {STATUS_LABEL[s]} · {counts.find((c) => c.status === s)?.count ?? 0}
          </Link>
        ))}
      </div>
      <AdminSearch defaultValue={q} placeholder="Search order #, name, phone, city, tracking…" />
      <AdminCard className="overflow-x-auto p-0">
        <table className="admin-table min-w-[800px]" data-testid="orders-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Items</th>
              <th>Status</th>
              <th>Courier</th>
              <th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  <Link href={`/admin/orders/${o.id}`} className="font-mono text-[13px] font-semibold hover:underline">
                    {o.number}
                  </Link>
                </td>
                <td>
                  {o.name}
                  <div className="text-[12px] text-[color:var(--admin-muted)]">
                    {o.phone} · {o.city}
                  </div>
                </td>
                <td className="whitespace-nowrap text-[color:var(--admin-muted)]">{o.createdAt.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone, day: "2-digit", month: "short" })}</td>
                <td>{o.itemCount}</td>
                <td>
                  <StatusBadge status={o.status} />
                </td>
                <td className="text-[12px]">
                  {o.courier || "—"}
                  {o.trackingNumber && <div className="font-mono text-[color:var(--admin-muted)]">{o.trackingNumber}</div>}
                </td>
                <td className="whitespace-nowrap text-right font-semibold tabular-nums">{formatPrice(o.total)}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <EmptyState title="No orders found." body="Try another status, or wait for the next ticket from the store." />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </AdminCard>
    </>
  );
}
