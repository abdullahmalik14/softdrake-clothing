"use server";

import { findOrderForTracking } from "@/lib/orders";
import type { OrderForView } from "@/components/store/order-details";

type TrackState = { error: string; order: OrderForView | null };

export async function trackOrder(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const number = String(formData.get("order") ?? "").slice(0, 40);
  const contact = String(formData.get("contact") ?? "").slice(0, 120);
  if (!number || !contact) return { error: "Enter your order number and the phone or email used at checkout.", order: null };
  const o = await findOrderForTracking(number, contact);
  if (!o) return { error: "We could not find an order with those details.", order: null };
  // Only send what the customer needs to see (no internal notes / access keys).
  return {
    error: "",
    order: {
      number: o.number,
      status: o.status,
      createdAt: o.createdAt,
      name: o.name,
      phone: o.phone,
      email: o.email,
      address: o.address,
      city: o.city,
      subtotal: o.subtotal,
      shippingFee: o.shippingFee,
      total: o.total,
      paymentMethod: o.paymentMethod,
      courier: o.courier,
      trackingNumber: o.trackingNumber,
      trackingUrl: o.trackingUrl,
      items: o.items.map((i) => ({ id: i.id, name: i.name, size: i.size, colorName: i.colorName, price: i.price, quantity: i.quantity, garment: i.garment, color: i.color, image: i.image })),
      events: o.events.map((e) => ({ id: e.id, status: e.status, note: e.note, createdAt: e.createdAt })),
    },
  };
}
