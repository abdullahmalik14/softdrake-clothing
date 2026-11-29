import "server-only";
import { fail, supabase } from "@/lib/db";
import { ORDER_STATUSES, STATUS_LABEL, type OrderStatusValue } from "@/lib/order-status";
import {
  asStatus,
  at,
  embeddedCount,
  mapCategory,
  mapOrder,
  mapProduct,
  many,
  one,
  type Category,
  type CategoryRow,
  type OrderRow,
  type ProductRow,
  type ProductWithRelations,
  type StoreOrder,
} from "@/lib/rows";

const ORDER_DETAIL = `
  id, number, access_key, customer_id, name, email, phone, address, city, postal_code,
  customer_note, subtotal, shipping_fee, total, payment_method, payment_status, status,
  courier, tracking_number, tracking_url, admin_notes, restocked, created_at, updated_at,
  order_items ( id, product_id, variant_id, name, size, color_name, garment, color, image, price, quantity ),
  order_events ( id, status, note, created_at ),
  customers ( id, tags, orders ( count ) )
`;

const PRODUCT_ADMIN = `
  id, name, slug, description, details, price, compare_at_price, images, garment, color,
  featured, active, category_id, created_at, updated_at,
  categories ( name, slug ),
  variants ( id, size, color_name, color_hex, stock, sku ),
  order_items ( count )
`;

function likeOr(q: string, columns: string[]) {
  const safe = q.replace(/[%_,.*()"]/g, " ").replace(/\s+/g, " ").trim();
  if (!safe) return null;
  const pattern = `"%${safe}%"`;
  return columns.map((column) => `${column}.ilike.${pattern}`).join(",");
}

export async function countPendingOrders() {
  try {
    const { count, error } = await supabase().from("orders").select("id", { count: "exact", head: true }).eq("status", "PENDING");
    fail(error);
    return count ?? 0;
  } catch {
    return 0;
  }
}

export async function getDashboard(since: Date, today: Date) {
  const [{ data: orderRows, error: orderError }, { count: customers, error: customerError }, { count: products, error: productError }, { data: lowRows, error: lowError }] =
    await Promise.all([
      supabase().from("orders").select("id, number, name, city, status, total, created_at").order("created_at", { ascending: false }),
      supabase().from("customers").select("id", { count: "exact", head: true }),
      supabase().from("products").select("id", { count: "exact", head: true }).eq("active", true),
      supabase()
        .from("variants")
        .select("id, stock, size, color_name, products!inner ( id, name, active )")
        .lte("stock", 3)
        .eq("products.active", true)
        .order("stock", { ascending: true })
        .limit(8),
    ]);
  fail(orderError);
  fail(customerError);
  fail(productError);
  fail(lowError);

  const orders = (orderRows ?? []) as { id: string; number: string; name: string; city: string; status: string; total: number; created_at: string }[];
  const open = orders.filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED");
  const last30 = open.filter((o) => new Date(o.created_at) >= since);
  const todayRows = open.filter((o) => new Date(o.created_at) >= today);
  const delivered = orders.filter((o) => o.status === "DELIVERED");
  const sum = (rows: { total: number }[]) => rows.reduce((n, o) => n + o.total, 0);

  const lowStock = ((lowRows ?? []) as unknown as { id: string; stock: number; size: string; color_name: string; products: { id: string; name: string } | { id: string; name: string }[] }[]).map(
    (row) => {
      const product = one(row.products);
      return {
        id: row.id,
        stock: row.stock,
        size: row.size,
        colorName: row.color_name,
        product: { id: product?.id ?? "", name: product?.name ?? "" },
      };
    },
  );

  return {
    revenue30: sum(last30),
    last30Count: last30.length,
    todayTotal: sum(todayRows),
    todayCount: todayRows.length,
    deliveredTotal: sum(delivered),
    allCount: open.length,
    aov: open.length ? Math.round(sum(open) / open.length) : 0,
    customers: customers ?? 0,
    products: products ?? 0,
    last30: last30.map((o) => ({ createdAt: at(o.created_at), total: o.total })),
    statusCounts: ORDER_STATUSES.map((status) => ({
      status: STATUS_LABEL[status],
      count: orders.filter((o) => o.status === status).length,
    })),
    recent: orders.slice(0, 6).map((o) => ({
      id: o.id,
      number: o.number,
      name: o.name,
      city: o.city,
      status: asStatus(o.status),
      total: o.total,
    })),
    lowStock,
  };
}

export type OrderListRow = {
  id: string;
  number: string;
  name: string;
  phone: string;
  city: string;
  createdAt: Date;
  status: OrderStatusValue;
  courier: string;
  trackingNumber: string;
  total: number;
  itemCount: number;
};

export async function listOrders(status?: OrderStatusValue, q = "") {
  let query = supabase()
    .from("orders")
    .select("id, number, name, phone, city, created_at, status, courier, tracking_number, total, order_items(count)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  const filter = likeOr(q, ["number", "name", "phone", "email", "city", "tracking_number"]);
  if (filter) query = query.or(filter);

  const [{ data, error }, { data: counts, error: countError }] = await Promise.all([
    query,
    supabase().from("orders").select("status"),
  ]);
  fail(error);
  fail(countError);

  const orders: OrderListRow[] = ((data ?? []) as unknown as {
    id: string;
    number: string;
    name: string;
    phone: string;
    city: string;
    created_at: string;
    status: string;
    courier: string;
    tracking_number: string;
    total: number;
    order_items: unknown;
  }[]).map((row) => ({
    id: row.id,
    number: row.number,
    name: row.name,
    phone: row.phone,
    city: row.city,
    createdAt: at(row.created_at),
    status: asStatus(row.status),
    courier: row.courier,
    trackingNumber: row.tracking_number,
    total: row.total,
    itemCount: embeddedCount(row.order_items),
  }));

  const byStatus = (counts ?? []) as { status: string }[];
  return {
    orders,
    total: byStatus.length,
    counts: ORDER_STATUSES.map((s) => ({ status: s, count: byStatus.filter((row) => row.status === s).length })),
  };
}

export async function getAdminOrder(id: string): Promise<StoreOrder | null> {
  const { data, error } = await supabase().from("orders").select(ORDER_DETAIL).eq("id", id).maybeSingle();
  fail(error);
  return data ? mapOrder(data as OrderRow) : null;
}

export type AdminProduct = ProductWithRelations & { soldCount: number };

export async function listAdminProducts(q = ""): Promise<AdminProduct[]> {
  let query = supabase().from("products").select(PRODUCT_ADMIN).order("created_at", { ascending: false });
  const safe = q.replace(/[%_]/g, "").trim();
  if (safe) query = query.ilike("name", `%${safe}%`);
  const { data, error } = await query;
  fail(error);
  return ((data ?? []) as unknown as (ProductRow & { order_items?: unknown })[]).map((row) => ({
    ...mapProduct(row),
    soldCount: embeddedCount(row.order_items),
  }));
}

export async function getAdminProduct(id: string): Promise<ProductWithRelations | null> {
  const { data, error } = await supabase()
    .from("products")
    .select(PRODUCT_ADMIN)
    .eq("id", id)
    .maybeSingle();
  fail(error);
  return data ? mapProduct(data as ProductRow) : null;
}

export async function listCategoryOptions() {
  const { data, error } = await supabase().from("categories").select("id, name, sort_order").order("sort_order", { ascending: true });
  fail(error);
  return ((data ?? []) as { id: string; name: string }[]).map((row) => ({ id: row.id, name: row.name }));
}

export async function listAdminCategories(): Promise<(Category & { productCount: number })[]> {
  const { data, error } = await supabase()
    .from("categories")
    .select("id, name, slug, description, image, sort_order, products(count)")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  fail(error);
  return ((data ?? []) as unknown as (CategoryRow & { products?: unknown })[]).map((row) => ({
    ...mapCategory(row),
    productCount: embeddedCount(row.products),
  }));
}

export type CustomerListRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city: string;
  tags: string[];
  orderCount: number;
  spend: number;
  last: Date | null;
};

type CustomerOrder = { total: number; status: string; created_at: string };

function customerStats(orders: CustomerOrder[]) {
  const valid = orders.filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED");
  const last = orders.reduce<Date | null>((d, o) => {
    const created = at(o.created_at);
    return !d || created > d ? created : d;
  }, null);
  return {
    orderCount: orders.length,
    spend: valid.reduce((n, o) => n + o.total, 0),
    last,
  };
}

export async function listCustomers(q = ""): Promise<CustomerListRow[]> {
  const filter = likeOr(q, ["name", "phone", "email", "city"]);
  let query = supabase().from("customers").select("id, name, phone, email, city, tags, orders(total, status, created_at)").limit(300);
  if (filter) query = query.or(filter);
  const { data, error } = await query;
  fail(error);

  const rows = (data ?? []) as {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    city: string;
    tags: string[];
    orders: CustomerOrder[] | null;
  }[];

  const tag = q.trim();
  if (tag) {
    const { data: tagged, error: tagError } = await supabase()
      .from("customers")
      .select("id, name, phone, email, city, tags, orders(total, status, created_at)")
      .contains("tags", [tag])
      .limit(300);
    fail(tagError);
    const seen = new Set(rows.map((row) => row.id));
    for (const extra of (tagged ?? []) as typeof rows) {
      if (!seen.has(extra.id)) rows.push(extra);
    }
  }

  return rows
    .map((row) => ({
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      city: row.city,
      tags: row.tags ?? [],
      ...customerStats(many(row.orders)),
    }))
    .sort((a, b) => b.spend - a.spend);
}

export type CustomerDetail = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  city: string;
  address: string;
  notes: string;
  tags: string[];
  createdAt: Date;
  orders: {
    id: string;
    number: string;
    total: number;
    status: OrderStatusValue;
    createdAt: Date;
    items: { name: string; size: string; quantity: number }[];
  }[];
};

export async function getCustomer(id: string): Promise<CustomerDetail | null> {
  const { data, error } = await supabase()
    .from("customers")
    .select("id, name, phone, email, city, address, notes, tags, created_at, orders(id, number, total, status, created_at, order_items(name, size, quantity))")
    .eq("id", id)
    .maybeSingle();
  fail(error);
  if (!data) return null;
  const row = data as {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    city: string;
    address: string;
    notes: string;
    tags: string[];
    created_at: string;
    orders: {
      id: string;
      number: string;
      total: number;
      status: string;
      created_at: string;
      order_items: { name: string; size: string; quantity: number }[] | null;
    }[] | null;
  };
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    city: row.city,
    address: row.address,
    notes: row.notes,
    tags: row.tags ?? [],
    createdAt: at(row.created_at),
    orders: many(row.orders)
      .map((order) => ({
        id: order.id,
        number: order.number,
        total: order.total,
        status: asStatus(order.status),
        createdAt: at(order.created_at),
        items: many(order.order_items),
      }))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
  };
}

export async function listSubscribers() {
  const [{ data, error }, { count, error: countError }] = await Promise.all([
    supabase().from("subscribers").select("id, email, created_at").order("created_at", { ascending: false }).limit(25),
    supabase().from("subscribers").select("id", { count: "exact", head: true }),
  ]);
  if (error || countError) return { subscribers: [], count: 0 };
  const subscribers = ((data ?? []) as { id: string; email: string; created_at: string }[]).map((row) => ({
    id: row.id,
    email: row.email,
    createdAt: at(row.created_at),
  }));
  return { subscribers, count: count ?? 0 };
}

export async function findProductIdBySlug(slug: string, exceptId?: string | null) {
  let query = supabase().from("products").select("id").eq("slug", slug);
  if (exceptId) query = query.neq("id", exceptId);
  const { data, error } = await query.maybeSingle();
  fail(error);
  return data?.id ?? null;
}

export async function findCategoryIdBySlug(slug: string, exceptId?: string | null) {
  let query = supabase().from("categories").select("id").eq("slug", slug);
  if (exceptId) query = query.neq("id", exceptId);
  const { data, error } = await query.maybeSingle();
  fail(error);
  return data?.id ?? null;
}

export type ProductWrite = {
  name: string;
  slug: string;
  description: string;
  details: string[];
  images: string[];
  price: number;
  compareAtPrice: number | null;
  categoryId: string | null;
  garment: string;
  color: string;
  featured: boolean;
  active: boolean;
};

export type VariantWrite = {
  id?: string;
  size: string;
  colorName: string;
  colorHex: string;
  stock: number;
  sku?: string | null;
};

export async function saveProductRecord(id: string | null, data: ProductWrite, variants: VariantWrite[]) {
  const { data: productId, error } = await supabase().rpc("save_product", {
    payload: {
      id,
      product: data,
      variants: variants.map((variant) => ({ ...variant, sku: variant.sku || null })),
    },
  });
  fail(error);
  return productId as string;
}

export async function deleteProductRecord(id: string) {
  const { error } = await supabase().from("products").delete().eq("id", id);
  fail(error);
}

export async function toggleProductField(id: string, field: "active" | "featured") {
  const { data, error } = await supabase().from("products").select("active, featured").eq("id", id).maybeSingle();
  fail(error);
  if (!data) return false;
  const { error: updateError } = await supabase().from("products").update({ [field]: !data[field] }).eq("id", id);
  fail(updateError);
  return true;
}

export async function saveCategoryRecord(id: string | null, input: { name: string; slug: string; description: string; sortOrder: number }) {
  const row = { name: input.name, slug: input.slug, description: input.description, sort_order: input.sortOrder };
  if (id) {
    const { error } = await supabase().from("categories").update(row).eq("id", id);
    fail(error);
    return;
  }
  const { error } = await supabase().from("categories").insert(row);
  fail(error);
}

export async function deleteCategoryRecord(id: string) {
  const { error } = await supabase().from("categories").delete().eq("id", id);
  fail(error);
}

export async function getOrderStatus(id: string) {
  const { data, error } = await supabase().from("orders").select("id, status, payment_method, payment_status").eq("id", id).maybeSingle();
  fail(error);
  if (!data) return null;
  return {
    id: data.id as string,
    status: asStatus(data.status as string),
    paymentMethod: data.payment_method as string,
    paymentStatus: data.payment_status as string,
  };
}

export async function updateCustomerRecord(id: string, notes: string, tags: string[]) {
  const { error } = await supabase().from("customers").update({ notes, tags }).eq("id", id);
  fail(error);
}
