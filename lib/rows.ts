import { isStatus, type OrderStatusValue } from "@/lib/order-status";

export function at(value: string): Date {
  return new Date(value);
}

export function asStatus(value: string): OrderStatusValue {
  if (!isStatus(value)) throw new Error(`Unknown order status: ${value}`);
  return value;
}

export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export function many<T>(value: T[] | null | undefined): T[] {
  return value ?? [];
}

export function embeddedCount(value: unknown): number {
  if (typeof value === "number") return value;
  if (Array.isArray(value)) {
    const first = value[0] as { count?: number } | undefined;
    return Number(first?.count ?? 0);
  }
  if (value && typeof value === "object" && "count" in value) return Number((value as { count: number }).count) || 0;
  return 0;
}

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  sortOrder: number;
};

export function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    image: row.image,
    sortOrder: row.sort_order,
  };
}

export type VariantRow = {
  id: string;
  size: string;
  color_name: string;
  color_hex: string;
  stock: number;
  sku?: string | null;
};

export type Variant = {
  id: string;
  size: string;
  colorName: string;
  colorHex: string;
  stock: number;
  sku: string | null;
};

export function mapVariant(row: VariantRow): Variant {
  return {
    id: row.id,
    size: row.size,
    colorName: row.color_name,
    colorHex: row.color_hex,
    stock: row.stock,
    sku: row.sku ?? null,
  };
}

export type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string[];
  price: number;
  compare_at_price: number | null;
  images: string[];
  garment: string;
  color: string;
  featured: boolean;
  active: boolean;
  category_id: string | null;
  created_at: string;
  updated_at: string;
  categories?: { name: string; slug: string } | { name: string; slug: string }[] | null;
  variants?: VariantRow[] | null;
};

export type ProductWithRelations = {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string[];
  price: number;
  compareAtPrice: number | null;
  images: string[];
  garment: string;
  color: string;
  featured: boolean;
  active: boolean;
  categoryId: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: { name: string; slug: string } | null;
  variants: Variant[];
};

export function mapProduct(row: ProductRow): ProductWithRelations {
  const category = one(row.categories);
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    details: row.details ?? [],
    price: row.price,
    compareAtPrice: row.compare_at_price,
    images: row.images ?? [],
    garment: row.garment,
    color: row.color,
    featured: row.featured,
    active: row.active,
    categoryId: row.category_id,
    createdAt: at(row.created_at),
    updatedAt: at(row.updated_at),
    category: category ? { name: category.name, slug: category.slug } : null,
    variants: many(row.variants).map(mapVariant),
  };
}

export type OrderItemRow = {
  id: string;
  product_id: string | null;
  variant_id: string | null;
  name: string;
  size: string;
  color_name: string;
  garment: string;
  color: string;
  image: string;
  price: number;
  quantity: number;
};

export type OrderItem = {
  id: string;
  productId: string | null;
  variantId: string | null;
  name: string;
  size: string;
  colorName: string;
  garment: string;
  color: string;
  image: string;
  price: number;
  quantity: number;
};

export function mapOrderItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    productId: row.product_id,
    variantId: row.variant_id,
    name: row.name,
    size: row.size,
    colorName: row.color_name,
    garment: row.garment,
    color: row.color,
    image: row.image,
    price: row.price,
    quantity: row.quantity,
  };
}

export type OrderEventRow = {
  id: string;
  status: string;
  note: string;
  created_at: string;
};

export type OrderEvent = {
  id: string;
  status: OrderStatusValue;
  note: string;
  createdAt: Date;
};

export function mapOrderEvent(row: OrderEventRow): OrderEvent {
  return { id: row.id, status: asStatus(row.status), note: row.note, createdAt: at(row.created_at) };
}

export type OrderRow = {
  id: string;
  number: string;
  access_key: string;
  customer_id: string | null;
  name: string;
  email: string | null;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  customer_note: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  payment_method: string;
  payment_status: string;
  status: string;
  courier: string;
  tracking_number: string;
  tracking_url: string;
  admin_notes: string;
  restocked: boolean;
  created_at: string;
  updated_at: string;
  order_items?: OrderItemRow[] | null;
  order_events?: OrderEventRow[] | null;
  customers?: { id: string; tags: string[]; orders?: unknown } | { id: string; tags: string[]; orders?: unknown }[] | null;
};

export type StoreOrder = {
  id: string;
  number: string;
  accessKey: string;
  customerId: string | null;
  name: string;
  email: string | null;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  customerNote: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatusValue;
  courier: string;
  trackingNumber: string;
  trackingUrl: string;
  adminNotes: string;
  restocked: boolean;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItem[];
  events: OrderEvent[];
  customer: { id: string; tags: string[]; orderCount: number } | null;
};

export function mapOrder(row: OrderRow): StoreOrder {
  const customer = one(row.customers);
  return {
    id: row.id,
    number: row.number,
    accessKey: row.access_key,
    customerId: row.customer_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    postalCode: row.postal_code,
    customerNote: row.customer_note,
    subtotal: row.subtotal,
    shippingFee: row.shipping_fee,
    total: row.total,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: asStatus(row.status),
    courier: row.courier,
    trackingNumber: row.tracking_number,
    trackingUrl: row.tracking_url,
    adminNotes: row.admin_notes,
    restocked: row.restocked,
    createdAt: at(row.created_at),
    updatedAt: at(row.updated_at),
    items: many(row.order_items).map(mapOrderItem),
    events: many(row.order_events).map(mapOrderEvent).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    customer: customer
      ? { id: customer.id, tags: customer.tags ?? [], orderCount: embeddedCount(customer.orders) }
      : null,
  };
}
