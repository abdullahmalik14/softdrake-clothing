import Link from "next/link";
import { AlertTriangle, Banknote, CalendarDays, ShoppingBag, TrendingUp } from "lucide-react";
import { db } from "@/lib/db";
import { formatPrice, site } from "@/lib/config";
import { STATUS_LABEL, ORDER_STATUSES } from "@/lib/order-status";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/page-header";
import { RevenueChart, StatusChart } from "@/components/admin/charts";
import { StatusBadge } from "@/components/admin/status-badge";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 29);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [allTime, last30, todayAgg, byStatus, customers, recent, lowStock, products] = await Promise.all([
    db.order.aggregate({ where: { status: { notIn: ["CANCELLED", "RETURNED"] } }, _sum: { total: true }, _count: true }),
    db.order.findMany({ where: { createdAt: { gte: since }, status: { notIn: ["CANCELLED", "RETURNED"] } }, select: { createdAt: true, total: true } }),
    db.order.aggregate({ where: { createdAt: { gte: today }, status: { notIn: ["CANCELLED", "RETURNED"] } }, _sum: { total: true }, _count: true }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.customer.count(),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    db.variant.findMany({ where: { stock: { lte: 3 }, product: { active: true } }, include: { product: { select: { name: true, id: true } } }, orderBy: { stock: "asc" }, take: 8 }),
    db.product.count({ where: { active: true } }),
  ]);
  const delivered = await db.order.aggregate({ where: { status: "DELIVERED" }, _sum: { total: true } });

  const days: { day: string; revenue: number; orders: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    days.push({ day: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }), revenue: 0, orders: 0 });
  }
  for (const o of last30) {
    const idx = Math.floor((new Date(o.createdAt).setHours(0, 0, 0, 0) - since.getTime()) / 86400000);
    if (days[idx]) {
      days[idx].revenue += o.total;
      days[idx].orders += 1;
    }
  }
  const revenue30 = last30.reduce((n, o) => n + o.total, 0);
  const statusData = ORDER_STATUSES.map((s) => ({ status: STATUS_LABEL[s], count: byStatus.find((b) => b.status === s)?._count ?? 0 }));
  const aov = allTime._count ? Math.round((allTime._sum.total ?? 0) / allTime._count) : 0;

  const stats = [
    { label: "Sales (30 days)", icon: TrendingUp, value: formatPrice(revenue30), sub: `${last30.length} orders` },
    { label: "Today", icon: CalendarDays, value: formatPrice(todayAgg._sum.total ?? 0), sub: `${todayAgg._count} orders` },
    { label: "Collected (delivered)", icon: Banknote, value: formatPrice(delivered._sum.total ?? 0), sub: "Cash received on delivery" },
    { label: "Avg. order value", icon: ShoppingBag, value: formatPrice(aov), sub: `${allTime._count} orders · ${customers} customers · ${products} live products` },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description={`Welcome back. Here is how ${site.brand.name} is doing.`} />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" data-testid="admin-stats">
        {stats.map((s) => (
          <Card key={s.label} className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-ink/70 sm:text-sm">{s.label}</p>
              <s.icon className="h-4 w-4 text-muted" />
            </div>
            <p className="mt-3 text-lg font-semibold tracking-tight tabular-nums sm:text-2xl">{s.value}</p>
            <p className="mt-1 text-xs text-muted">{s.sub}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card>
          <h2 className="font-medium">Revenue · last 30 days</h2>
          <div className="mt-4"><RevenueChart data={days} currency={site.commerce.currencySymbol} /></div>
        </Card>
        <Card>
          <h2 className="font-medium">Orders by status</h2>
          <div className="mt-4"><StatusChart data={statusData} /></div>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card className="p-0">
          <div className="flex items-center justify-between p-6 pb-3">
            <h2 className="font-medium">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm underline-offset-4 hover:underline">All orders</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id} className="border-t border-ink/5 hover:bg-ink/[0.02]">
                    <td className="px-6 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-medium">{o.number}</Link></td>
                    <td className="px-3 py-3">{o.name}<div className="text-xs text-muted">{o.city}</div></td>
                    <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-6 py-3 text-right font-medium">{formatPrice(o.total)}</td>
                  </tr>
                ))}
                {recent.length === 0 && <tr><td className="px-6 py-8 text-center text-muted">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <h2 className="flex items-center gap-2 font-medium"><AlertTriangle className="h-4 w-4 text-amber-600" /> Low stock</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {lowStock.map((v) => (
              <li key={v.id} className="flex justify-between gap-3">
                <Link href={`/admin/products/${v.product.id}`} className="truncate hover:underline">{v.product.name} <span className="text-muted">· {v.colorName} {v.size}</span></Link>
                <span className={v.stock === 0 ? "font-semibold text-rose-600" : "font-semibold text-amber-700"}>{v.stock}</span>
              </li>
            ))}
            {lowStock.length === 0 && <li className="text-muted">All variants have healthy stock.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
