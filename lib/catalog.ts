import "server-only";
import { fail, supabase } from "@/lib/db";
import { mapCategory, mapProduct, type Category, type CategoryRow, type ProductRow, type ProductWithRelations } from "@/lib/rows";

const PRODUCT_SELECT = `
  id, name, slug, description, details, price, compare_at_price, images, garment, color,
  featured, active, category_id, created_at, updated_at,
  categories ( name, slug ),
  variants ( id, size, color_name, color_hex, stock, sku )
`;

export type { ProductWithRelations };

export async function getCategories(): Promise<Category[]> {
  try {
    const { data, error } = await supabase()
      .from("categories")
      .select("id, name, slug, description, image, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    fail(error);
    return ((data ?? []) as CategoryRow[]).map(mapCategory);
  } catch (err) {
    console.error("[catalog] categories failed", err);
    return [];
  }
}

export type ShopQuery = { category?: string; q?: string; sort?: string; size?: string; featured?: boolean; take?: number };

export async function getProducts(query: ShopQuery = {}): Promise<ProductWithRelations[]> {
  try {
    const { data, error } = await supabase().from("products").select(PRODUCT_SELECT).eq("active", true);
    fail(error);
    let rows = ((data ?? []) as ProductRow[]).map(mapProduct);
    if (query.category) rows = rows.filter((p) => p.category?.slug === query.category);
    if (query.featured) rows = rows.filter((p) => p.featured);
    if (query.size) rows = rows.filter((p) => p.variants.some((v) => v.size === query.size && v.stock > 0));
    if (query.q) {
      const q = query.q.toLowerCase();
      rows = rows.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.category?.name.toLowerCase().includes(q) ?? false),
      );
    }
    rows.sort((a, b) => {
      if (query.sort === "price-asc") return a.price - b.price;
      if (query.sort === "price-desc") return b.price - a.price;
      if (query.sort === "name") return a.name.localeCompare(b.name);
      if (query.sort === "featured") return Number(b.featured) - Number(a.featured) || b.createdAt.getTime() - a.createdAt.getTime();
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
    return query.take ? rows.slice(0, query.take) : rows;
  } catch (err) {
    console.error("[catalog] products failed", err);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<ProductWithRelations | null> {
  const { data, error } = await supabase().from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("active", true).maybeSingle();
  fail(error);
  return data ? mapProduct(data as ProductRow) : null;
}

export function totalStock(p: { variants: { stock: number }[] }) {
  return p.variants.reduce((n, v) => n + v.stock, 0);
}
