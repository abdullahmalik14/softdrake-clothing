import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { OrderDetails } from "@/components/store/order-details";
import { Reveal } from "@/components/store/reveal";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[number]">) {
  const { number } = await params;
  const sp = await searchParams;
  const key = typeof sp.k === "string" ? sp.k : "";
  const isNew = sp.new === "1";
  const order = await db.order.findUnique({
    where: { number },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
  // The access key in the link keeps other people's orders private.
  if (!order || !key || order.accessKey !== key) notFound();

  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
      <Reveal>
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[color:var(--color-accent)]">Order {order.number}</p>
        <h1 className="mt-3 font-serif text-5xl sm:text-7xl" data-testid="order-heading">
          {isNew ? <>Thank you, {order.name.split(" ")[0]}.</> : "Your order"}
        </h1>
        {isNew && (
          <p className="mt-4 max-w-2xl text-ink/75">
            Your order is placed. We will call <b>{order.phone}</b> to confirm, then dispatch it. Pay <b>in cash</b> when it arrives.
            Save your order number <b className="font-mono">{order.number}</b> to track it anytime.
          </p>
        )}
      </Reveal>
      <div className="mt-10">
        <OrderDetails order={order} />
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/shop" className={buttonVariants()}>Continue shopping</Link>
        <Link href={`/track?order=${order.number}`} className={buttonVariants({ variant: "outline" })}>Track order</Link>
      </div>
    </div>
  );
}
