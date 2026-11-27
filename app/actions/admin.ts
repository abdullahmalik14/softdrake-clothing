"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { isStatus, type OrderStatusValue } from "@/lib/order-status";
import { CLOSED_STATUSES, CheckoutError, restockOrder, unrestockOrder } from "@/lib/orders";
import { sendStatusEmail } from "@/lib/mail";
import { saveSettings } from "@/lib/settings";
import { GARMENT_TYPES } from "@/components/store/garment-art";

export type ActionState = { ok?: boolean; error?: string; message?: string };

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

function revalidateStore() {
  revalidatePath("/", "layout");
}

/* ---------------- Products ---------------- */

const variantSchema = z.object({
  id: z.string().optional(),
  size: z.string().trim().min(1).max(10),
  colorName: z.string().trim().min(1).max(40),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  stock: z.coerce.number().int().min(0).max(100000),
  sku: z.string().trim().max(60).optional().nullable(),
});

const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(4000),
  price: z.coerce.number().int().min(0),
  compareAtPrice: z.coerce.number().int().min(0).optional().nullable(),
  categoryId: z.string().optional().nullable(),
  garment: z.enum(GARMENT_TYPES),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") ? formData.get("compareAtPrice") : null,
    categoryId: formData.get("categoryId") || null,
    garment: formData.get("garment"),
    color: formData.get("color"),
  });
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · ") };

  let variants: z.infer<typeof variantSchema>[];
  try {
    variants = z.array(variantSchema).parse(JSON.parse(String(formData.get("variants") ?? "[]")));
  } catch {
    return { error: "Variants are invalid. Each needs a size, colour name, colour (#hex) and stock." };
  }
  const keys = new Set<string>();
  for (const v of variants) {
    const k = `${v.size}|${v.colorName}`.toLowerCase();
    if (keys.has(k)) return { error: `Duplicate variant: ${v.size} / ${v.colorName}` };
    keys.add(k);
  }

  const d = parsed.data;
  const data = {
    name: d.name,
    slug: slugify(d.slug || d.name),
    description: d.description,
    details: lines(formData.get("details")),
    images: lines(formData.get("images")).filter((u) => /^https?:\/\//.test(u) || u.startsWith("/")),
    price: d.price,
    compareAtPrice: d.compareAtPrice || null,
    categoryId: d.categoryId || null,
    garment: d.garment,
    color: d.color,
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
  };

  const clash = await db.product.findFirst({ where: { slug: data.slug, ...(id ? { NOT: { id } } : {}) }, select: { id: true } });
  if (clash) return { error: `Another product already uses the URL "${data.slug}". Change the slug.` };

  let productId = id;
  try {
    await db.$transaction(async (tx) => {
      if (productId) {
        await tx.product.update({ where: { id: productId }, data });
      } else {
        productId = (await tx.product.create({ data })).id;
      }
      const keepIds = variants.map((v) => v.id).filter(Boolean) as string[];
      await tx.variant.deleteMany({ where: { productId: productId!, id: { notIn: keepIds } } });
      for (const v of variants) {
        const vd = { size: v.size, colorName: v.colorName, colorHex: v.colorHex, stock: v.stock, sku: v.sku || null };
        if (v.id) await tx.variant.update({ where: { id: v.id }, data: vd });
        else await tx.variant.create({ data: { ...vd, productId: productId! } });
      }
    });
  } catch (err) {
    console.error(err);
    return { error: "Could not save. Check that SKUs are unique." };
  }
  revalidateStore();
  redirect(`/admin/products/${productId}?saved=1`);
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  await db.product.delete({ where: { id } });
  revalidateStore();
  redirect("/admin/products");
}

export async function toggleProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const field = formData.get("field") === "featured" ? "featured" : "active";
  const p = await db.product.findUnique({ where: { id }, select: { active: true, featured: true } });
  if (!p) return;
  await db.product.update({ where: { id }, data: { [field]: !p[field] } });
  revalidateStore();
}

/* ---------------- Categories ---------------- */

export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return { error: "Name is too short" };
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const description = String(formData.get("description") ?? "").trim().slice(0, 500);
  const sortOrder = Number(formData.get("sortOrder") ?? 0) || 0;
  const clash = await db.category.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) } });
  if (clash) return { error: `Slug "${slug}" is already used` };
  if (id) await db.category.update({ where: { id }, data: { name, slug, description, sortOrder } });
  else await db.category.create({ data: { name, slug, description, sortOrder } });
  revalidateStore();
  return { ok: true, message: id ? "Category updated" : "Category added" };
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  await db.category.delete({ where: { id: String(formData.get("id")) } });
  revalidateStore();
}

/* ---------------- Orders ---------------- */

export async function updateOrder(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id"));
  const statusRaw = String(formData.get("status") ?? "");
  if (!isStatus(statusRaw)) return { error: "Unknown status" };
  const status: OrderStatusValue = statusRaw;
  const courier = String(formData.get("courier") ?? "").trim().slice(0, 60);
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim().slice(0, 80);
  const trackingUrlRaw = String(formData.get("trackingUrl") ?? "").trim().slice(0, 300);
  const trackingUrl = /^https?:\/\//.test(trackingUrlRaw) ? trackingUrlRaw : "";
  const adminNotes = String(formData.get("adminNotes") ?? "").slice(0, 4000);
  const eventNote = String(formData.get("eventNote") ?? "").trim().slice(0, 300);
  const notify = formData.get("notify") === "on";
  const paymentStatus = String(formData.get("paymentStatus") ?? "UNPAID");

  const current = await db.order.findUnique({ where: { id } });
  if (!current) return { error: "Order not found" };
  if (status === "SHIPPED" && !courier && current.status !== "SHIPPED") return { error: "Add the courier name before marking as dispatched." };

  const changed = current.status !== status;
  try {
    await db.$transaction(async (tx) => {
      const wasClosed = CLOSED_STATUSES.includes(current.status);
      const nowClosed = CLOSED_STATUSES.includes(status);
      if (!wasClosed && nowClosed) await restockOrder(tx, id);
      if (wasClosed && !nowClosed) await unrestockOrder(tx, id);
      await tx.order.update({
        where: { id },
        data: {
          status,
          courier,
          trackingNumber,
          trackingUrl,
          adminNotes,
          paymentStatus: ["UNPAID", "PAID", "REFUNDED"].includes(paymentStatus) ? paymentStatus : current.paymentStatus,
          ...(status === "DELIVERED" && current.paymentMethod === "COD" && changed ? { paymentStatus: "PAID" } : {}),
        },
      });
      if (changed || eventNote) await tx.orderEvent.create({ data: { orderId: id, status, note: eventNote } });
    });
  } catch (err) {
    if (err instanceof CheckoutError) return { error: err.message };
    console.error(err);
    return { error: "Could not update the order" };
  }

  if (changed && notify) {
    const o = await db.order.findUnique({ where: { id }, include: { items: true } });
    if (o) after(() => sendStatusEmail(o).catch((e) => console.error(e)));
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: changed ? `Status changed to ${status.replaceAll("_", " ").toLowerCase()}` : "Order saved" };
}

/* ---------------- Customers ---------------- */

export async function updateCustomer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id"));
  const notes = String(formData.get("notes") ?? "").slice(0, 4000);
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 20);
  await db.customer.update({ where: { id }, data: { notes, tags } });
  revalidatePath(`/admin/customers/${id}`);
  return { ok: true, message: "Customer saved" };
}

/* ---------------- Settings ---------------- */

export async function updateSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const shippingFee = Math.max(0, Math.round(Number(formData.get("shippingFee") ?? 0)));
  const freeShippingThreshold = Math.max(0, Math.round(Number(formData.get("freeShippingThreshold") ?? 0)));
  const notifyEmail = String(formData.get("notifyEmail") ?? "").trim();
  if (notifyEmail && !z.email().safeParse(notifyEmail).success) return { error: "Notification email is not valid" };
  await saveSettings({
    shippingFee,
    freeShippingThreshold,
    announcement: String(formData.get("announcement") ?? "").trim().slice(0, 200),
    notifyEmail,
    acceptingOrders: formData.get("acceptingOrders") === "on",
  });
  revalidateStore();
  return { ok: true, message: "Settings saved" };
}
