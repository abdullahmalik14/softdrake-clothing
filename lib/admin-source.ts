import "server-only";
import { ORDER_STATUSES, type OrderStatusValue } from "@/lib/order-status";
import {
  countPendingOrders as livePending,
  getAdminOrder as liveOrder,
  getCustomer as liveCustomer,
  getDashboard as liveDashboard,
  listAdminCategories as liveCategories,
  listAdminProducts as liveProducts,
  listCustomers as liveCustomers,
  listOrders as liveOrders,
  listSubscribers as liveSubscribers,
} from "@/lib/admin-queries";
import { findProductIdBySlug } from "@/lib/admin-queries";
import {
  demo,
  demoCustomerDetail,
  demoCustomers,
  demoOrderDetail,
  demoOrderList,
  demoPendingCount,
  demoSubscribers,
  filterCustomers,
  filterOrderRows,
  isAdminDemo,
  isDemoId,
} from "@/lib/admin-demo";

export { isAdminDemo, isDemoId };

export async function pendingOrdersForAdmin() {
  const live = await livePending();
  return isAdminDemo() ? live + demoPendingCount() : live;
}

export type AdminDashboard = Awaited<ReturnType<typeof liveDashboard>> & {
  demo: boolean;
  categorySales: { category: string; revenue: number; orders: number; units: number }[];
  topProducts: { name: string; slug: string; revenue: number; units: number; image: string }[];
  activity: { at: Date; title: string; text: string; tone: string }[];
  days: { day: string; date?: string; revenue: number; orders: number }[];
};

export async function dashboardForAdmin(since: Date, today: Date): Promise<AdminDashboard> {
  const live = await liveDashboard(since, today);
  if (!isAdminDemo()) {
    const days: AdminDashboard["days"] = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(since);
      d.setDate(since.getDate() + i);
      days.push({ day: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }), revenue: 0, orders: 0 });
    }
    for (const o of live.last30) {
      const idx = Math.floor((new Date(o.createdAt).setHours(0, 0, 0, 0) - since.getTime()) / 86400000);
      if (days[idx]) {
        days[idx].revenue += o.total;
        days[idx].orders += 1;
      }
    }
    return {
      ...live,
      demo: false,
      categorySales: [],
      topProducts: [],
      activity: [],
      days,
    };
  }

  const days = demo.revenue.map((r) => ({ day: r.day, date: r.date, revenue: r.revenue, orders: r.orders }));
  const k = demo.kpis;
  const recent = [
    ...demoOrderList()
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5)
      .map((o) => ({ id: o.id, number: o.number, name: o.name, city: o.city, status: o.status, total: o.total })),
    ...live.recent,
  ].slice(0, 8);

  const lowStock = await Promise.all(
    demo.lowStock.map(async (v) => {
      const liveId = await findProductIdBySlug(v.slug).catch(() => null);
      return {
        id: v.id,
        stock: v.stock,
        size: v.size,
        colorName: v.colorName,
        product: { id: liveId ?? v.id, name: v.productName },
      };
    }),
  );

  return {
    ...live,
    demo: true,
    revenue30: k.revenue30,
    last30Count: k.orders30,
    todayTotal: k.todayRevenue,
    todayCount: k.todayOrders,
    deliveredTotal: k.deliveredTotal,
    allCount: k.orders30,
    aov: k.aov,
    customers: Math.max(live.customers, k.customers),
    products: Math.max(live.products, k.products),
    last30: [],
    statusCounts: demo.statusCounts.map((s) => ({ status: s.status, count: s.count })),
    recent,
    lowStock,
    categorySales: demo.categorySales,
    topProducts: demo.topProducts,
    activity: demo.activity.map((a) => ({ at: new Date(a.at), title: a.title, text: a.text, tone: a.tone })),
    days,
  };
}

export async function ordersForAdmin(status?: OrderStatusValue, q = "") {
  const live = await liveOrders(status, q);
  if (!isAdminDemo()) return { ...live, demo: false as const };
  const demoRows = filterOrderRows(demoOrderList(), status, q);
  const seen = new Set(live.orders.map((o) => o.number));
  const merged = [...demoRows.filter((o) => !seen.has(o.number)), ...live.orders].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
  const allDemo = demoOrderList();
  const counts = ORDER_STATUSES.map((s) => ({
    status: s,
    count: (live.counts.find((c) => c.status === s)?.count ?? 0) + allDemo.filter((o) => o.status === s).length,
  }));
  return { orders: merged, total: counts.reduce((n, c) => n + c.count, 0), counts, demo: true as const };
}

export async function orderForAdmin(id: string) {
  if (isDemoId(id)) return demoOrderDetail(id);
  return liveOrder(id);
}

export async function customersForAdmin(q = "") {
  const live = await liveCustomers(q);
  if (!isAdminDemo()) return live;
  const extra = filterCustomers(demoCustomers(), q);
  const seen = new Set(live.map((c) => c.phone.replace(/\s/g, "")));
  return [...extra.filter((c) => !seen.has(c.phone.replace(/\s/g, ""))), ...live];
}

export async function customerForAdmin(id: string) {
  if (isDemoId(id)) return demoCustomerDetail(id);
  return liveCustomer(id);
}

export async function categoriesForAdmin() {
  const live = await liveCategories();
  if (!isAdminDemo()) return live;
  if (live.length > 0) return live;
  return demo.categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    image: "",
    sortOrder: c.sortOrder,
    productCount: c.productCount,
  }));
}

export async function productsForAdmin(q = "") {
  return liveProducts(q);
}

export async function subscribersForAdmin() {
  const live = await liveSubscribers();
  if (!isAdminDemo()) return live;
  const { subscribers, count } = demoSubscribers();
  const seen = new Set(live.subscribers.map((s) => s.email.toLowerCase()));
  const extra = subscribers.filter((s) => !seen.has(s.email.toLowerCase()));
  return { subscribers: [...extra, ...live.subscribers], count: count + live.count };
}
