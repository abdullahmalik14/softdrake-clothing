import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Phone, Mail, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { formatPrice, site } from "@/lib/config";
import { STATUS_LABEL } from "@/lib/order-status";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/admin/status-badge";
import { OrderForm } from "@/components/admin/order-form";
import { ProductThumb } from "@/components/store/product-thumb";
import { StatusTimeline } from "@/components/store/order-details";

export const metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, events: { orderBy: { createdAt: "asc" } }, customer: { include: { _count: { select: { orders: true } } } } },
  });
  if (!order) notFound();
  const wa = order.phone.replace(/\D/g, "").replace(/^0/, "92");

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Orders</Link>
      <div className="mb-8 flex flex-wrap items-center gap-4">
        <h1 className="font-mono text-3xl font-semibold">{order.number}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-muted">{order.createdAt.toLocaleString("en-GB", { timeZone: site.commerce.timeZone, dateStyle: "medium", timeStyle: "short" })}</span>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="font-medium">Items</h2>
            <ul className="mt-4 divide-y divide-ink/5">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3 text-sm">
                  <ProductThumb image={i.image || null} garment={i.garment} color={i.color} name={i.name} className="h-16 w-14 rounded-lg" />
                  <div className="flex-1">
                    {i.productId ? <Link href={`/admin/products/${i.productId}`} className="font-medium hover:underline">{i.name}</Link> : <span className="font-medium">{i.name}</span>}
                    <div className="text-muted">{i.colorName} · {i.size}</div>
                  </div>
                  <div className="text-muted">{formatPrice(i.price)} × {i.quantity}</div>
                  <div className="w-24 text-right font-medium">{formatPrice(i.price * i.quantity)}</div>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd></div>
              <div className="flex justify-between text-base font-semibold"><dt>Total · {order.paymentMethod} · {order.paymentStatus.toLowerCase()}</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </Card>
          <Card>
            <h2 className="font-medium">Customer</h2>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-base font-medium">{order.name}</p>
                <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted" /> <a href={`tel:${order.phone}`}>{order.phone}</a> · <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="text-emerald-700 underline">WhatsApp</a></p>
                {order.email && <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted" /> {order.email}</p>}
                <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted" /> {order.address}, {order.city} {order.postalCode}</p>
              </div>
              <div className="space-y-2">
                {order.customerNote && <p className="rounded-xl bg-amber-50 p-3 text-amber-900"><b>Customer note:</b> {order.customerNote}</p>}
                {order.customer && (
                  <Link href={`/admin/customers/${order.customer.id}`} className="block rounded-xl border border-ink/10 p-3 hover:border-ink">
                    CRM profile · {order.customer._count.orders} order{order.customer._count.orders === 1 ? "" : "s"}
                    {order.customer.tags.length > 0 && <span className="text-muted"> · {order.customer.tags.join(", ")}</span>}
                  </Link>
                )}
              </div>
            </div>
          </Card>
          <Card>
            <h2 className="font-medium">Timeline</h2>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <StatusTimeline order={order} />
              <ul className="space-y-3 text-sm">
                {order.events.map((e) => (
                  <li key={e.id} className="border-l-2 border-ink/10 pl-3">
                    <div className="font-medium">{STATUS_LABEL[e.status]}</div>
                    {e.note && <div className="text-muted">{e.note}</div>}
                    <div className="text-xs text-muted">{e.createdAt.toLocaleString("en-GB", { timeZone: site.commerce.timeZone, dateStyle: "medium", timeStyle: "short" })}</div>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
        <Card className="h-fit xl:sticky xl:top-8">
          <h2 className="mb-4 font-medium">Manage order</h2>
          <OrderForm
            order={{
              id: order.id,
              status: order.status,
              courier: order.courier,
              trackingNumber: order.trackingNumber,
              trackingUrl: order.trackingUrl,
              adminNotes: order.adminNotes,
              paymentStatus: order.paymentStatus,
              hasEmail: !!order.email,
            }}
          />
        </Card>
      </div>
    </>
  );
}
