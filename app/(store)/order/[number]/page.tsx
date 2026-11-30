import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByNumber } from "@/lib/orders";
import { OrderDetails, StatusTimeline } from "@/components/store/order-details";
import { ConfirmedMark } from "@/components/store/confirmed-mark";
import { ProductThumb } from "@/components/store/product-thumb";
import { Reveal } from "@/components/store/reveal";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice, site } from "@/lib/config";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[number]">) {
  const { number } = await params;
  const sp = await searchParams;
  const key = typeof sp.k === "string" ? sp.k : "";
  const isNew = sp.new === "1";
  const order = await getOrderByNumber(number);
  // The access key in the link keeps other people's orders private.
  if (!order || !key || order.accessKey !== key) notFound();

  const firstName = order.name.split(" ")[0] || order.name;
  const isCod = order.paymentMethod === "COD";

  if (!isNew) {
    return (
      <div className="container-wide pt-10 sm:pt-16 pb-20">
        <Reveal>
          <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span>/</span>
            <span className="text-ink">Order {order.number}</span>
          </nav>
          <p className="eyebrow mt-6 text-muted">Order {order.number}</p>
          <h1 className="mt-3 font-serif text-[clamp(3rem,6vw,5.5rem)] leading-[0.95]" data-testid="order-heading">
            Your order
          </h1>
        </Reveal>
        <div className="mt-12">
          <OrderDetails order={order} />
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={`/track?order=${order.number}`} className={buttonVariants()}>Track order</Link>
          <Link href="/collections" className={buttonVariants({ variant: "outline" })}>Continue shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-wide pt-10 sm:pt-16 pb-20" data-testid="order-success">
      <div className="grid gap-8 border-b border-ink/12 pb-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <ConfirmedMark />
          <p className="eyebrow mt-8 text-muted">Order {order.number}</p>
          <h1 className="mt-3 font-serif text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95]" data-testid="order-heading">
            Order confirmed.
          </h1>
          <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-ink/75">
            Thank you, {firstName}. We will call <span className="font-medium text-ink">{order.phone}</span> to confirm
            the address, then dispatch in-stock pieces in 1–2 days. Save your order number to track it anytime.
          </p>
        </div>
        <div className="flex flex-col gap-5 lg:col-span-4 lg:items-end lg:text-right">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
              {isCod ? "To pay on delivery" : "Order total"}
            </p>
            <p className="mt-2 font-serif text-[clamp(2.2rem,4vw,3.25rem)] leading-none" data-testid="cod-amount">
              {formatPrice(order.total)}
            </p>
            {isCod && <p className="mt-2 text-sm text-ink/70">Cash on delivery · no card needed</p>}
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href={`/track?order=${order.number}`} className={buttonVariants({ size: "lg" })} data-testid="success-track">
              Track order
            </Link>
            <Link href="/collections" className={buttonVariants({ variant: "outline", size: "lg" })} data-testid="success-continue">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-12 lg:gap-8">
        <section className="rounded-[2px] border border-line bg-cream p-6 sm:p-8 lg:col-span-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Delivering to</h2>
          <p className="mt-4 font-serif text-2xl leading-none">{order.name}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-ink/75">
            {order.address}
            <br />
            {order.city}
            {order.postalCode ? `, ${order.postalCode}` : ""}
          </p>
          <p className="mt-1 text-[15px] text-ink/75">{order.phone}</p>
          {order.email && <p className="mt-1 text-[15px] text-ink/75">{order.email}</p>}

          <div className="mt-8 border-t border-ink/10 pt-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Estimated delivery</h2>
            <p className="mt-3 font-serif text-2xl leading-none">1–2 days after confirmation</p>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-ink/70">
              We call first, then dispatch in-stock pieces. Use Track order for packing and courier updates.
            </p>
          </div>
        </section>

        <section className="rounded-[2px] border border-line bg-cream p-6 sm:p-8 lg:col-span-7">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Items in this order</h2>
          <ul className="mt-5 space-y-4">
            {order.items.map((i) => (
              <li key={i.id} className="flex gap-3 text-sm">
                <ProductThumb image={i.image || null} garment={i.garment} color={i.color} name={i.name} className="h-20 w-16 shrink-0" sizes="64px" />
                <div className="min-w-0 flex-1">
                  <div className="font-medium">{i.name}</div>
                  <div className="text-muted">{i.colorName} · {i.size} × {i.quantity}</div>
                </div>
                <div className="shrink-0 font-medium">{formatPrice(i.price * i.quantity)}</div>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-semibold">
              <dt>{isCod ? "To pay on delivery" : "Total"}</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-12 rounded-[2px] border border-line bg-cream p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-[clamp(1.7rem,2.4vw,2.15rem)] leading-none">Order status</h2>
          <span className="text-sm text-muted">Placed {new Intl.DateTimeFormat("en-GB", { timeZone: site.commerce.timeZone, dateStyle: "medium", timeStyle: "short" }).format(order.createdAt)}</span>
        </div>
        <div className="mt-6 max-w-xl">
          <StatusTimeline order={order} />
        </div>
      </section>
    </div>
  );
}
