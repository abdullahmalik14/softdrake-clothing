"use server";

import { after } from "next/server";
import { z } from "zod";
import { fail, supabase } from "@/lib/db";
import { site } from "@/lib/config";
import { getSettings } from "@/lib/settings";
import { getProvider } from "@/lib/payments";
import { CheckoutError, checkoutMessage } from "@/lib/orders";
import { sendNewOrderEmails } from "@/lib/mail";
import { normalizePhone, randomCode } from "@/lib/utils";
import type { OrderStatusValue } from "@/lib/order-status";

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
    const { data: placed, error } = await supabase().rpc("place_order", {
      payload: {
        items: [...qty.entries()].map(([variantId, quantity]) => ({ variantId, quantity })),
        customer: {
          name: data.name,
          phone: normalizePhone(data.phone),
          email: data.email ? data.email.toLowerCase() : null,
          city: data.city,
          address: data.address,
        },
        order: {
          numberPrefix: site.brand.orderPrefix,
          accessKey: randomCode(24, "abcdefghijkmnpqrstuvwxyz23456789"),
          postalCode: data.postalCode ?? "",
          customerNote: data.note ?? "",
          shippingFee: settings.shippingFee,
          freeShippingThreshold: settings.freeShippingThreshold,
          paymentMethod: provider.id,
          eventNote: "Order placed online (Cash on Delivery)",
        },
      },
    });
    if (error) {
      const message = checkoutMessage(error.message);
      if (message) throw new CheckoutError(message);
      throw error;
    }
    const order = placed as {
      id: string;
      number: string;
      accessKey: string;
      status: OrderStatusValue;
      name: string;
      email: string | null;
      phone: string;
      address: string;
      city: string;
      customerNote: string;
      subtotal: number;
      shippingFee: number;
      total: number;
      paymentMethod: string;
      items: { name: string; size: string; colorName: string; price: number; quantity: number }[];
    };

    const payment = await provider.start({ id: order.id, number: order.number, total: order.total });
    if (payment.paymentStatus !== "UNPAID") {
      const { error: paymentError } = await supabase().from("orders").update({ payment_status: payment.paymentStatus }).eq("id", order.id);
      fail(paymentError);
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
