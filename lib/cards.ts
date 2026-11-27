import type { CardProduct } from "@/components/store/product-card";
import type { ProductWithRelations } from "@/lib/catalog";

export function toCard(p: ProductWithRelations): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    image: p.images[0] ?? null,
    garment: p.garment,
    color: p.color,
    category: p.category?.name ?? null,
    colors: [...new Set(p.variants.map((v) => v.colorHex))],
    soldOut: p.variants.every((v) => v.stock <= 0),
  };
}
