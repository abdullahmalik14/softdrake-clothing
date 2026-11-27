"use server";

import { after } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSettings, shippingFor } from "@/lib/settings";
import { getProvider } from "@/lib/payments";
import { CheckoutError, generateOrderNumber } from "@/lib/orders";
import { sendNewOrderEmails } from "@/lib/mail";
import { normalizePhone, randomCode } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80),
  phone: z.string().trim().min(7, "Please enter a valid phone number").max(20).regex(/^[+\d\s()-]+$/, "Please enter a valid phone number"),
  email: z.union([z.literal(""), z.email("Please enter a valid email")]).optional(),
  address: z.string().trim().min(6, "Please enter your full address").max(300),
  city: z.string().trim().min(2, "Please enter your city").max(60),
  postalCode: z.string().trim().max(12).optional(),
  note: z.string().trim().max(500).optional(),
  paymentMethod: z.string().default("COD"),
  website: z.string().max(0).optional(), // honeypot
  items: z
    .array(z.object({ variantId: z.string().min(1), quantity: z.number().int().min(1).max(20) }))
    .min(1, "Your bag is empty")
    .max(30),
});

export type CheckoutInput = z.input<typeof schema>;
export type CheckoutResult =
  | { ok: true; number: string; accessKey: string; redirectUrl?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  const data = parsed.data;
  const settings = await getSettings();
  if (!settings.acceptingOrders) return { ok: false, error: "We are not taking new orders right now. Please try again later." };

  const provider = getProvider(data.paymentMethod);
  if (!provider) return { ok: false, error: "This payment method is not available." };

  // merge duplicate lines
  const qty = new Map<string, number>();
  for (const i of data.items) qty.set(i.variantId, (qty.get(i.variantId) ?? 0) + i.quantity);

  try {
    const order = await db.$transaction(async (tx) => {
      const variants = await tx.variant.findMany({
        where: { id: { in: [...qty.keys()] } },
        include: { product: true },
      });
      if (variants.length !== qty.size) throw new CheckoutError("Some items in your bag are no longer available. Please review your bag.");

      let subtotal = 0;
      for (const v of variants) {
        if (!v.product.active) throw new CheckoutError(`${v.product.name} is no longer available.`);
        const q = qty.get(v.id)!;
        // atomic stock decrement — fails if someone bought the last piece first
        const res = await tx.variant.updateMany({ where: { id: v.id, stock: { gte: q } }, data: { stock: { decrement: q } } });
        if (res.count === 0) throw new CheckoutError(`Sorry, only ${v.stock} left of ${v.product.name} (${v.size}, ${v.colorName}).`);
        subtotal += v.product.price * q;
      }
      const shippingFee = shippingFor(subtotal, settings);
      const phone = normalizePhone(data.phone);
      const email = data.email ? data.email.toLowerCase() : null;

      const customer = await tx.customer.upsert({
        where: { phone },
        create: { name: data.name, phone, email, city: data.city, address: data.address },
        update: { name: data.name, ...(email ? { email } : {}), city: data.city, address: data.address },
      });

      const number = await generateOrderNumber(tx);
      return tx.order.create({
        data: {
          number,
          accessKey: randomCode(24, "abcdefghijkmnpqrstuvwxyz23456789"),
          customerId: customer.id,
          name: data.name,
          email,
          phone,
          address: data.address,
          city: data.city,
          postalCode: data.postalCode ?? "",
          customerNote: data.note ?? "",
          subtotal,
          shippingFee,
          total: subtotal + shippingFee,
          paymentMethod: provider.id,
          items: {
            create: variants.map((v) => ({
              productId: v.productId,
              variantId: v.id,
              name: v.product.name,
              size: v.size,
              colorName: v.colorName,
              garment: v.product.garment,
              color: v.colorHex,
              image: v.product.images[0] ?? "",
              price: v.product.price,
              quantity: qty.get(v.id)!,
            })),
          },
          events: { create: { status: "PENDING", note: "Order placed online (Cash on Delivery)" } },
        },
        include: { items: true },
      });
    });

    const payment = await provider.start({ id: order.id, number: order.number, total: order.total });
    if (payment.paymentStatus !== "UNPAID") {
      await db.order.update({ where: { id: order.id }, data: { paymentStatus: payment.paymentStatus } });
    }

    after(() =>
      sendNewOrderEmails({ ...order, status: order.status }).catch((err) => console.error("[checkout] email failed", err)),
    );

    return { ok: true, number: order.number, accessKey: order.accessKey, redirectUrl: payment.action === "redirect" ? payment.url : undefined };
  } catch (err) {
    if (err instanceof CheckoutError) return { ok: false, error: err.message };
    console.error("[checkout] failed", err);
    return { ok: false, error: "Something went wrong placing your order. Please try again." };
  }
}
