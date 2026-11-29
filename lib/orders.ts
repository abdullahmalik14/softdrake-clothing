import "server-only";
import { fail, supabase } from "@/lib/db";
import { mapOrder, type OrderRow, type StoreOrder } from "@/lib/rows";
import type { OrderStatusValue } from "@/lib/order-status";

export class CheckoutError extends Error {}

export const CLOSED_STATUSES: OrderStatusValue[] = ["CANCELLED", "RETURNED"];

const ORDER_SELECT = `
  id, number, access_key, customer_id, name, email, phone, address, city, postal_code,
  customer_note, subtotal, shipping_fee, total, payment_method, payment_status, status,
  courier, tracking_number, tracking_url, admin_notes, restocked, created_at, updated_at,
  order_items ( id, product_id, variant_id, name, size, color_name, garment, color, image, price, quantity ),
  order_events ( id, status, note, created_at )
`;

export function checkoutMessage(message: string) {
  const marker = "CHECKOUT:";
  const at = message.indexOf(marker);
  if (at === -1) return null;
  return message.slice(at + marker.length).split("\n")[0].trim();
}

export async function getOrderByNumber(number: string): Promise<StoreOrder | null> {
  const { data, error } = await supabase().from("orders").select(ORDER_SELECT).eq("number", number).maybeSingle();
  fail(error);
  return data ? mapOrder(data as OrderRow) : null;
}

export async function findOrderForTracking(number: string, contact: string) {
  const c = contact.trim().toLowerCase();
  const digits = c.replace(/\D/g, "");
  const order = await getOrderByNumber(number.trim().toUpperCase());
  if (!order) return null;
  const emailOk = order.email && order.email.toLowerCase() === c;
  const phoneDigits = order.phone.replace(/\D/g, "");
  const phoneOk = digits.length >= 7 && (phoneDigits.endsWith(digits.slice(-10)) || digits.endsWith(phoneDigits.slice(-10)));
  return emailOk || phoneOk ? order : null;
}
