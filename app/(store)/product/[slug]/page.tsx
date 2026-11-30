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
  const others = (await getProducts({ take: 24 })).filter((r) => r.id !== p.id);
  const same = others.filter((r) => r.category?.slug === p.category?.slug);
  const rest = others.filter((r) => r.category?.slug !== p.category?.slug);
  const related = [...same, ...rest].slice(0, 4);

  return (
    <div className="container-wide pt-0 lg:pt-8">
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
        <section className="mt-28">
          <p className="eyebrow text-muted">Complete the look</p>
          <h2 className="mt-3 font-serif text-[clamp(2.2rem,4vw,3.75rem)] leading-none">You may also like</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-2 gap-y-10 sm:gap-x-3 lg:grid-cols-4">
            {related.map((r, i) => (
              <ProductCard key={r.id} p={toCard(r)} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
