import Link from "next/link";
import { dashboardForAdmin } from "@/lib/admin-source";
import { formatPrice, site } from "@/lib/config";
import { PageHeader } from "@/components/admin/page-header";
import { AdminCard, DemoMark, Kpi, Kicker } from "@/components/admin/ui";
import { CategoryChart, RevenueChart, StatusChart, TopProductsChart } from "@/components/admin/charts";
import { StatusBadge } from "@/components/admin/status-badge";

export const metadata = { title: "Dashboard" };

function formatWhen(d: Date) {
  return d.toLocaleString("en-GB", { timeZone: site.commerce.timeZone, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default async function Dashboard() {
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - 29);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const stats = await dashboardForAdmin(since, today);

  return (
    <>
      <PageHeader
        title="The desk"
        description={`A view of ${site.brand.shortName} over the last thirty days — sales, the rail, and what needs a call.`}
      />
      <DemoMark show={stats.demo} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5" data-testid="admin-stats">
        <Kpi label="Revenue · 30 days" value={formatPrice(stats.revenue30)} hint={`${stats.last30Count} orders in the window`} />
        <Kpi label="Today" value={formatPrice(stats.todayTotal)} hint={`${stats.todayCount} order${stats.todayCount === 1 ? "" : "s"} since midnight`} accent="rust" />
        <Kpi label="Average order" value={formatPrice(stats.aov)} hint={`${stats.customers} customers on the books`} />
        <Kpi label="Collected" value={formatPrice(stats.deliveredTotal)} hint="Cash received on delivery" accent="sage" />
        <Kpi label="Low stock" value={String(stats.lowStock.length)} hint={`${stats.products} live pieces on the rail`} accent="rust" />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <AdminCard>
          <Kicker>Ledger</Kicker>
          <h2 className="mt-1 font-serif text-2xl">Revenue, last six weeks</h2>
          <p className="mt-1 text-[12px] text-[color:var(--admin-muted)]">PKR, cash on delivery. Quiet mid-weeks, busier weekends.</p>
          <div className="mt-4" data-testid="chart-revenue">
            <RevenueChart data={stats.days} />
          </div>
        </AdminCard>
        <AdminCard>
          <Kicker>The floor</Kicker>
          <h2 className="mt-1 font-serif text-2xl">Orders by status</h2>
          <p className="mt-1 text-[12px] text-[color:var(--admin-muted)]">Where each ticket sits today.</p>
          <div className="mt-4" data-testid="chart-status">
            <StatusChart data={stats.statusCounts} />
          </div>
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <AdminCard>
          <Kicker>The rail</Kicker>
          <h2 className="mt-1 font-serif text-2xl">Sales by category</h2>
          {stats.categorySales.length ? (
            <div className="mt-2" data-testid="chart-category">
              <CategoryChart data={stats.categorySales} />
            </div>
          ) : (
            <p className="mt-8 text-sm text-[color:var(--admin-muted)]">Category sales appear once there are delivered orders, or when demo figures are on.</p>
          )}
        </AdminCard>
        <AdminCard>
          <Kicker>Favourites</Kicker>
          <h2 className="mt-1 font-serif text-2xl">Top pieces</h2>
          {stats.topProducts.length ? (
            <div className="mt-2" data-testid="chart-products">
              <TopProductsChart data={stats.topProducts} />
            </div>
          ) : (
            <p className="mt-8 text-sm text-[color:var(--admin-muted)]">Top products will show here after the first sales.</p>
          )}
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <AdminCard className="p-0">
          <div className="flex items-end justify-between px-6 pt-6">
            <div>
              <Kicker>Incoming</Kicker>
              <h2 className="mt-1 font-serif text-2xl">Recent orders</h2>
            </div>
            <Link href="/admin/orders" className="text-[13px] underline-offset-4 hover:underline">
              All orders
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="admin-table">
              <tbody>
                {stats.recent.map((o) => (
                  <tr key={o.id}>
                    <td className="font-mono text-[13px] font-medium">
                      <Link href={`/admin/orders/${o.id}`} className="hover:underline">
                        {o.number}
                      </Link>
                    </td>
                    <td>
                      {o.name}
                      <div className="text-[12px] text-[color:var(--admin-muted)]">{o.city}</div>
                    </td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="text-right font-medium tabular-nums">{formatPrice(o.total)}</td>
                  </tr>
                ))}
                {stats.recent.length === 0 && (
                  <tr>
                    <td className="py-10 text-center text-[color:var(--admin-muted)]" colSpan={4}>
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </AdminCard>

        <div className="space-y-4">
          <AdminCard>
            <Kicker>Watch</Kicker>
            <h2 className="mt-1 font-serif text-2xl">Low stock</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {stats.lowStock.map((v) => (
                <li key={v.id} className="flex justify-between gap-3 border-b border-[color:var(--admin-line)] pb-3 last:border-0 last:pb-0">
                  <Link href={`/admin/products/${v.product.id}`} className="min-w-0 truncate hover:underline">
                    {v.product.name} <span className="text-[color:var(--admin-muted)]">· {v.colorName} {v.size}</span>
                  </Link>
                  <span className={`shrink-0 font-semibold tabular-nums ${v.stock === 0 ? "text-[#8C3B24]" : "text-[#B85C38]"}`}>{v.stock}</span>
                </li>
              ))}
              {stats.lowStock.length === 0 && <li className="text-[color:var(--admin-muted)]">All variants have healthy stock.</li>}
            </ul>
          </AdminCard>
          {stats.activity.length > 0 && (
            <AdminCard>
              <Kicker>The book</Kicker>
              <h2 className="mt-1 font-serif text-2xl">Recent activity</h2>
              <ol className="mt-4 space-y-3">
                {stats.activity.slice(0, 6).map((a) => (
                  <li key={a.at.toISOString() + a.title} className="border-l-2 border-[color:var(--admin-line)] pl-3">
                    <p className="text-[13px] font-medium">{a.title}</p>
                    <p className="text-[12px] text-[color:var(--admin-muted)]">{a.text}</p>
                    <p className="mt-0.5 text-[11px] text-[color:var(--admin-muted)]">{formatWhen(a.at)}</p>
                  </li>
                ))}
              </ol>
            </AdminCard>
          )}
        </div>
      </div>
    </>
  );
}
