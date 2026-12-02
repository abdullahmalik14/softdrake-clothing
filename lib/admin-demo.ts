import "server-only";
import raw from "@/data/admin-demo.json";
import { asStatus, type StoreOrder } from "@/lib/rows";
import type { OrderStatusValue } from "@/lib/order-status";
import type { CustomerDetail, CustomerListRow, OrderListRow } from "@/lib/admin-queries";

/** Demo figures are on by default so a fresh pull looks full, with no .env required.
 *  Set ADMIN_DEMO=0 or NEXT_PUBLIC_ADMIN_DEMO=0 (or "false") to use the database only. */
export function isAdminDemo() {
  const v = (process.env.ADMIN_DEMO ?? process.env.NEXT_PUBLIC_ADMIN_DEMO ?? "1").trim().toLowerCase();
  return v !== "0" && v !== "false" && v !== "off";
}

export function isDemoId(id: string | null | undefined) {
  return Boolean(id && id.startsWith("demo-"));
}

export const demo = raw;

export function demoPendingCount() {
  return demo.orders.filter((o) => o.status === "PENDING").length;
}

export function demoOrderList(): OrderListRow[] {
  return demo.orders.map((o) => ({
    id: o.id,
    number: o.number,
    name: o.name,
    phone: o.phone,
    city: o.city,
    createdAt: new Date(o.createdAt),
    status: asStatus(o.status),
    courier: o.courier,
    trackingNumber: o.trackingNumber,
    total: o.total,
    itemCount: o.items.reduce((n, i) => n + i.quantity, 0),
  }));
}

export function demoOrderDetail(id: string): StoreOrder | null {
  const o = demo.orders.find((row) => row.id === id || row.number === id);
  if (!o) return null;
  const tags = o.customerTags ?? [];
  const orderCount = demo.orders.filter((row) => row.customerId === o.customerId).length;
  return {
    id: o.id,
    number: o.number,
    accessKey: o.accessKey,
    customerId: o.customerId,
    name: o.name,
    email: o.email,
    phone: o.phone,
    address: o.address,
    city: o.city,
    postalCode: o.postalCode,
    customerNote: o.customerNote,
    subtotal: o.subtotal,
    shippingFee: o.shippingFee,
    total: o.total,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    status: asStatus(o.status),
    courier: o.courier,
    trackingNumber: o.trackingNumber,
    trackingUrl: o.trackingUrl,
    adminNotes: o.adminNotes,
    restocked: o.restocked,
    createdAt: new Date(o.createdAt),
    updatedAt: new Date(o.updatedAt),
    items: o.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      variantId: i.variantId,
      name: i.name,
      size: i.size,
      colorName: i.colorName,
      garment: i.garment,
      color: i.color,
      image: i.image,
      price: i.price,
      quantity: i.quantity,
    })),
    events: o.events.map((e) => ({
      id: e.id,
      status: asStatus(e.status),
      note: e.note,
      createdAt: new Date(e.createdAt),
    })),
    customer: o.customerId ? { id: o.customerId, tags, orderCount } : null,
  };
}

export function demoCustomers(): CustomerListRow[] {
  return demo.customers.map((c) => {
    const orders = demo.orders.filter((o) => o.customerId === c.id);
    const valid = orders.filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED");
    const last = orders.map((o) => new Date(o.createdAt)).sort((a, b) => b.getTime() - a.getTime())[0] ?? null;
    return {
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      city: c.city,
      tags: c.tags,
      orderCount: orders.length,
      spend: valid.reduce((n, o) => n + o.total, 0),
      last,
    };
  });
}

export function demoCustomerDetail(id: string): CustomerDetail | null {
  const c = demo.customers.find((row) => row.id === id);
  if (!c) return null;
  const orders = demo.orders
    .filter((o) => o.customerId === c.id)
    .map((o) => ({
      id: o.id,
      number: o.number,
      total: o.total,
      status: asStatus(o.status) as OrderStatusValue,
      createdAt: new Date(o.createdAt),
      items: o.items.map((i) => ({ name: i.name, size: i.size, quantity: i.quantity })),
    }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    city: c.city,
    address: c.address,
    notes: c.notes,
    tags: c.tags,
    createdAt: new Date(c.since + "T00:00:00+05:00"),
    orders,
  };
}

export function demoSubscribers() {
  return {
    count: demo.subscribers.length,
    subscribers: demo.subscribers.map((s) => ({
      id: s.id,
      email: s.email,
      createdAt: new Date(s.createdAt),
    })),
  };
}

export function filterOrderRows(rows: OrderListRow[], status?: OrderStatusValue, q = "") {
  const needle = q.trim().toLowerCase();
  return rows.filter((o) => {
    if (status && o.status !== status) return false;
    if (!needle) return true;
    return [o.number, o.name, o.phone, o.city, o.courier, o.trackingNumber].join(" ").toLowerCase().includes(needle);
  });
}

export function filterCustomers(rows: CustomerListRow[], q = "") {
  const needle = q.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter((c) => {
    if (c.tags.some((t) => t.toLowerCase() === needle)) return true;
    return [c.name, c.phone, c.email ?? "", c.city, c.tags.join(" ")].join(" ").toLowerCase().includes(needle);
  });
}
