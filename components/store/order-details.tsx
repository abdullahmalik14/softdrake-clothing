import { Check, PackageX } from "lucide-react";
import { formatPrice, site } from "@/lib/config";
import { FLOW, STATUS_HINT, STATUS_LABEL, type OrderStatusValue } from "@/lib/order-status";
import { ProductThumb } from "@/components/store/product-thumb";
import { cn } from "@/lib/utils";

export type OrderForView = {
  number: string;
  status: OrderStatusValue;
  createdAt: Date;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  postalCode?: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  courier: string;
  trackingNumber: string;
  trackingUrl: string;
  items: { id: string; name: string; size: string; colorName: string; price: number; quantity: number; garment: string; color: string; image: string }[];
  events: { id: string; status: OrderStatusValue; note: string; createdAt: Date }[];
};

const fmt = (d: Date) => new Intl.DateTimeFormat("en-GB", { timeZone: site.commerce.timeZone, dateStyle: "medium", timeStyle: "short" }).format(d);

export function StatusTimeline({ order }: { order: OrderForView }) {
  const closed = order.status === "CANCELLED" || order.status === "RETURNED";
  const reached = new Map<OrderStatusValue, Date>();
  order.events.forEach((e) => reached.set(e.status, e.createdAt));
  const currentIdx = FLOW.indexOf(order.status);

  if (closed) {
    return (
      <div className="flex items-start gap-4 bg-rose-50 p-5 text-rose-900">
        <PackageX className="h-6 w-6 shrink-0" />
        <div>
          <div className="font-semibold">{STATUS_LABEL[order.status]}</div>
          <p className="text-sm">{STATUS_HINT[order.status]}</p>
        </div>
      </div>
    );
  }

  return (
    <ol className="relative" data-testid="status-timeline">
      {FLOW.map((s, i) => {
        const done = i <= currentIdx;
        const current = i === currentIdx;
        const at = reached.get(s);
        return (
          <li key={s} className="relative flex gap-4 pb-7 last:pb-0">
            {i < FLOW.length - 1 && <span className={cn("absolute left-[15px] top-8 h-[calc(100%-2rem)] w-px", i < currentIdx ? "bg-ink" : "bg-ink/15")} />}
            <span
              className={cn(
                "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border text-xs",
                done ? "border-ink bg-ink text-paper" : "border-ink/20 bg-paper text-muted",
                current && "ring-4 ring-ink/10",
              )}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <div className="pt-1">
              <div className={cn("font-medium", !done && "text-muted")} data-current={current || undefined}>
                {STATUS_LABEL[s]}
              </div>
              {current && <p className="text-sm text-muted">{STATUS_HINT[s]}</p>}
              {at && <p className="text-xs text-muted">{fmt(at)}</p>}
              {s === "SHIPPED" && done && (order.courier || order.trackingNumber) && (
                <p className="mt-1 text-sm">
                  {order.courier} {order.trackingNumber && <>· <span className="font-mono">{order.trackingNumber}</span></>}
                  {order.trackingUrl && (
                    <a href={order.trackingUrl} target="_blank" rel="noreferrer" className="ml-2 underline">
                      Track with courier
                    </a>
                  )}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetails({ order }: { order: OrderForView }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="rounded-[2px] border border-line bg-cream p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-[28px] leading-none">Order status</h2>
          <span className="text-sm text-muted">Placed {fmt(order.createdAt)}</span>
        </div>
        <div className="mt-6">
          <StatusTimeline order={order} />
        </div>
      </div>
      <aside className="space-y-6">
        <div className="rounded-[2px] border border-line bg-cream p-6 sm:p-8">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">Items</h3>
          <ul className="mt-4 space-y-4">
            {order.items.map((i) => (
              <li key={i.id} className="flex gap-3 text-sm">
                <ProductThumb image={i.image || null} garment={i.garment} color={i.color} name={i.name} className="h-20 w-16" sizes="64px" />
                <div className="flex-1">
                  <div className="font-medium">{i.name}</div>
                  <div className="text-muted">{i.colorName} · {i.size} × {i.quantity}</div>
                </div>
                <div>{formatPrice(i.price * i.quantity)}</div>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd></div>
            <div className="flex justify-between font-semibold"><dt>Total ({order.paymentMethod === "COD" ? "Cash on Delivery" : order.paymentMethod})</dt><dd>{formatPrice(order.total)}</dd></div>
          </dl>
        </div>
        <div className="rounded-[2px] border border-line bg-cream p-6 sm:p-8 text-sm">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">Delivering to</h3>
          <p className="mt-3 font-medium">{order.name}</p>
          <p className="text-muted">
            {order.address}, {order.city}
            {order.postalCode ? `, ${order.postalCode}` : ""}
          </p>
          <p className="text-muted">{order.phone}</p>
        </div>
      </aside>
    </div>
  );
}
