import { listCategoryOptions } from "@/lib/admin-queries";
import { site } from "@/lib/config";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const categories = await listCategoryOptions();
  return (
    <>
      <PageHeader title="New product" description="Add a piece to the rail." eyebrow="The rail" />
      <ProductForm categories={categories} sizes={site.commerce.sizes} />
    </>
  );
}
