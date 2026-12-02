import Link from "next/link";
import { Plus } from "lucide-react";
import { productsForAdmin, isAdminDemo } from "@/lib/admin-source";
import { formatPrice } from "@/lib/config";
import { toggleProduct } from "@/app/actions/admin";
import { Badge } from "@/components/ui/card";
import { AdminCard, AdminSearch, DemoMark } from "@/components/admin/ui";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { ProductThumb } from "@/components/store/product-thumb";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const products = await productsForAdmin(q);
  return (
    <>
      <PageHeader title="Products" description={`${products.length} pieces on the rail.`} eyebrow="The rail">
        <Link href="/admin/products/new" className={buttonVariants()}><Plus className="h-4 w-4" /> New product</Link>
      </PageHeader>
      <DemoMark show={isAdminDemo()} />
      <AdminSearch defaultValue={q} placeholder="Search products…" />
      <AdminCard className="overflow-x-auto p-0">
        <table className="admin-table min-w-[760px]">
          <thead>
            <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Sold lines</th><th>Visible</th><th>Featured</th></tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stock = p.variants.reduce((n, v) => n + v.stock, 0);
              return (
                <tr key={p.id} >
                  <td >
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 font-medium hover:underline">
                      <ProductThumb image={p.images[0]} garment={p.garment} color={p.color} name={p.name} className="h-12 w-10 rounded-[2px]" />
                      {p.name}
                    </Link>
                  </td>
                  <td >{p.category?.name ?? "—"}</td>
                  <td >{formatPrice(p.price)}</td>
                  <td ><span className={stock === 0 ? "font-semibold text-rose-600" : stock < 10 ? "font-semibold text-amber-700" : ""}>{stock}</span> <span className="text-xs text-muted">/ {p.variants.length} var.</span></td>
                  <td >{p.soldCount}</td>
                  <td >
                    <form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="active" />
                      <button><Badge className={p.active ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}>{p.active ? "Live" : "Hidden"}</Badge></button>
                    </form>
                  </td>
                  <td >
                    <form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="featured" />
                      <button><Badge className={p.featured ? "bg-amber-100 text-amber-900" : "bg-stone-100 text-stone-500"}>{p.featured ? "On rail" : "No"}</Badge></button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </AdminCard>
    </>
  );
}
