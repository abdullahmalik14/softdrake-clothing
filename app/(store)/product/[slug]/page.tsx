import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/store/product-view";
import { ProductCard } from "@/components/store/product-card";
import { getProductBySlug, getProducts } from "@/lib/catalog";
import { toCard } from "@/lib/cards";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug).catch(() => null);
  return p ? { title: p.name, description: p.description.slice(0, 160) } : { title: "Product" };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const related = (await getProducts({ category: p.category?.slug, take: 5 })).filter((r) => r.id !== p.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
      <ProductView
        p={{
          id: p.id,
          slug: p.slug,
          name: p.name,
          description: p.description,
          details: p.details,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          images: p.images,
          garment: p.garment,
          color: p.color,
          category: p.category?.name ?? null,
          variants: p.variants,
        }}
      />
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="font-serif text-4xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((r, i) => (
              <ProductCard key={r.id} p={toCard(r)} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
