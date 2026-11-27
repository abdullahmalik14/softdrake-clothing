import { db } from "@/lib/db";
import { site } from "@/lib/config";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="New product" />
      <ProductForm categories={categories} sizes={site.commerce.sizes} />
    </>
  );
}
