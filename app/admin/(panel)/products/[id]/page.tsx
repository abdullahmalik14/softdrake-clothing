import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getAdminProduct, listCategoryOptions } from "@/lib/admin-queries";
import { site } from "@/lib/config";
import { deleteProduct } from "@/app/actions/admin";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const saved = (await searchParams).saved === "1";
  const [product, categories] = await Promise.all([getAdminProduct(id), listCategoryOptions()]);
  if (!product) notFound();
  const order = site.commerce.sizes;
  const variants = [...product.variants].sort((a, b) => a.colorName.localeCompare(b.colorName) || order.indexOf(a.size) - order.indexOf(b.size));
  return (
    <>
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <PageHeader title={product.name} eyebrow="The rail">
        <Link href={`/product/${product.slug}`} target="_blank" className={buttonVariants({ variant: "outline", size: "sm" })}><ExternalLink className="h-4 w-4" /> View</Link>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={product.id} />
          <ConfirmButton message="Delete this product? This cannot be undone.">Delete</ConfirmButton>
        </form>
      </PageHeader>
      {saved && <p className="mb-6 rounded-[2px] bg-emerald-50 px-4 py-3 text-sm text-emerald-800" data-testid="saved-banner">Saved. Changes are live in the store.</p>}
      <ProductForm
        key={product.updatedAt.toISOString()}
        categories={categories}
        sizes={site.commerce.sizes}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          details: product.details,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          images: product.images,
          garment: product.garment,
          color: product.color,
          featured: product.featured,
          active: product.active,
          categoryId: product.categoryId,
          variants: variants.map((v) => ({ id: v.id, size: v.size, colorName: v.colorName, colorHex: v.colorHex, stock: v.stock, sku: v.sku })),
        }}
      />
    </>
  );
}
