import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function getCategories() {
  try {
    return await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, slug: true, description: true, image: true } });
  } catch (err) {
    console.error("[catalog] categories failed", err);
    return [];
  }
}

export type ShopQuery = { category?: string; q?: string; sort?: string; size?: string; featured?: boolean; take?: number };

const productInclude = {
  category: { select: { name: true, slug: true } },
  variants: { select: { id: true, size: true, colorName: true, colorHex: true, stock: true } },
} satisfies Prisma.ProductInclude;

export type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export async function getProducts(query: ShopQuery = {}) {
  const where: Prisma.ProductWhereInput = { active: true };
  if (query.category) where.category = { slug: query.category };
  if (query.featured) where.featured = true;
  if (query.q) {
    where.OR = [
      { name: { contains: query.q, mode: "insensitive" } },
      { description: { contains: query.q, mode: "insensitive" } },
      { category: { name: { contains: query.q, mode: "insensitive" } } },
    ];
  }
  if (query.size) where.variants = { some: { size: query.size, stock: { gt: 0 } } };
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    query.sort === "price-asc"
      ? [{ price: "asc" }]
      : query.sort === "price-desc"
        ? [{ price: "desc" }]
        : query.sort === "name"
          ? [{ name: "asc" }]
          : query.sort === "featured"
            ? [{ featured: "desc" }, { createdAt: "desc" }]
            : [{ createdAt: "desc" }];
  try {
    return await db.product.findMany({ where, orderBy, include: productInclude, take: query.take });
  } catch (err) {
    console.error("[catalog] products failed", err);
    return [];
  }
}

export async function getProductBySlug(slug: string) {
  return db.product.findFirst({ where: { slug, active: true }, include: productInclude });
}

export function totalStock(p: { variants: { stock: number }[] }) {
  return p.variants.reduce((n, v) => n + v.stock, 0);
}
