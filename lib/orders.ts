import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { site } from "@/lib/config";
import { randomCode } from "@/lib/utils";
import type { OrderStatusValue } from "@/lib/order-status";

export class CheckoutError extends Error {}

export async function generateOrderNumber(tx: Prisma.TransactionClient) {
  for (let i = 0; i < 6; i++) {
    const number = `${site.brand.orderPrefix}-${randomCode(6, "0123456789")}`;
    const exists = await tx.order.findUnique({ where: { number }, select: { id: true } });
    if (!exists) return number;
  }
  return `${site.brand.orderPrefix}-${Date.now().toString().slice(-8)}`;
}

/** Put stock back when an order is cancelled/returned (only once). */
export async function restockOrder(tx: Prisma.TransactionClient, orderId: string) {
  const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || order.restocked) return;
  for (const item of order.items) {
    if (item.variantId) await tx.variant.updateMany({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } });
  }
  await tx.order.update({ where: { id: orderId }, data: { restocked: true } });
}

/** Take stock again if a cancelled/returned order is re-opened. */
export async function unrestockOrder(tx: Prisma.TransactionClient, orderId: string) {
  const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || !order.restocked) return;
  for (const item of order.items) {
    if (!item.variantId) continue;
    const res = await tx.variant.updateMany({ where: { id: item.variantId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
    if (res.count === 0) throw new CheckoutError(`Not enough stock to re-open (${item.name} ${item.size})`);
  }
  await tx.order.update({ where: { id: orderId }, data: { restocked: false } });
}

export const CLOSED_STATUSES: OrderStatusValue[] = ["CANCELLED", "RETURNED"];

export async function findOrderForTracking(number: string, contact: string) {
  const c = contact.trim().toLowerCase();
  const digits = c.replace(/\D/g, "");
  const order = await db.order.findUnique({
    where: { number: number.trim().toUpperCase() },
    include: { items: true, events: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) return null;
  const emailOk = order.email && order.email.toLowerCase() === c;
  const phoneDigits = order.phone.replace(/\D/g, "");
  const phoneOk = digits.length >= 7 && (phoneDigits.endsWith(digits.slice(-10)) || digits.endsWith(phoneDigits.slice(-10)));
  return emailOk || phoneOk ? order : null;
}
