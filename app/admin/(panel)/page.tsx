import Link from "next/link";
import { AlertTriangle, Banknote, CalendarDays, ShoppingBag, TrendingUp } from "lucide-react";
import { getDashboard } from "@/lib/admin-queries";
import { formatPrice, site } from "@/lib/config";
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
  const statsData = await getDashboard(since, today);

  const days: { day: string; revenue: number; orders: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    days.push({ day: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }), revenue: 0, orders: 0 });
  }
  for (const o of statsData.last30) {
    const idx = Math.floor((new Date(o.createdAt).setHours(0, 0, 0, 0) - since.getTime()) / 86400000);
    if (days[idx]) {
      days[idx].revenue += o.total;
      days[idx].orders += 1;
    }
  }

  const stats = [
    { label: "Sales (30 days)", icon: TrendingUp, value: formatPrice(statsData.revenue30), sub: `${statsData.last30Count} orders` },
    { label: "Today", icon: CalendarDays, value: formatPrice(statsData.todayTotal), sub: `${statsData.todayCount} orders` },
    { label: "Collected (delivered)", icon: Banknote, value: formatPrice(statsData.deliveredTotal), sub: "Cash received on delivery" },
    { label: "Avg. order value", icon: ShoppingBag, value: formatPrice(statsData.aov), sub: `${statsData.allCount} orders · ${statsData.customers} customers · ${statsData.products} live products` },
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
          <div className="mt-4"><StatusChart data={statsData.statusCounts} /></div>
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
                {statsData.recent.map((o) => (
                  <tr key={o.id} className="border-t border-ink/5 hover:bg-ink/[0.02]">
                    <td className="px-6 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-medium">{o.number}</Link></td>
                    <td className="px-3 py-3">{o.name}<div className="text-xs text-muted">{o.city}</div></td>
                    <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-6 py-3 text-right font-medium">{formatPrice(o.total)}</td>
                  </tr>
                ))}
                {statsData.recent.length === 0 && <tr><td className="px-6 py-8 text-center text-muted">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <h2 className="flex items-center gap-2 font-medium"><AlertTriangle className="h-4 w-4 text-amber-600" /> Low stock</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {statsData.lowStock.map((v) => (
              <li key={v.id} className="flex justify-between gap-3">
                <Link href={`/admin/products/${v.product.id}`} className="truncate hover:underline">{v.product.name} <span className="text-muted">· {v.colorName} {v.size}</span></Link>
                <span className={v.stock === 0 ? "font-semibold text-rose-600" : "font-semibold text-amber-700"}>{v.stock}</span>
              </li>
            ))}
            {statsData.lowStock.length === 0 && <li className="text-muted">All variants have healthy stock.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
