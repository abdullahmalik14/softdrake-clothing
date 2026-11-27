import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/config";
import { toggleProduct } from "@/app/actions/admin";
import { Card, Badge } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { ProductThumb } from "@/components/store/product-thumb";

export const metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const products = await db.product.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : undefined,
    orderBy: { createdAt: "desc" },
    include: { category: true, variants: { select: { stock: true } }, _count: { select: { orderItems: true } } },
  });
  return (
    <>
      <PageHeader title="Products" description={`${products.length} products`}>
        <Link href="/admin/products/new" className={buttonVariants()}><Plus className="h-4 w-4" /> New product</Link>
      </PageHeader>
      <form className="mb-4">
        <input name="q" defaultValue={q} placeholder="Search products…" className="h-11 w-full max-w-md rounded-full border border-ink/15 bg-white px-5 text-sm focus:border-ink focus:outline-none" />
      </form>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="text-left text-xs uppercase tracking-[0.12em] text-muted">
            <tr><th className="px-6 py-4 font-medium">Product</th><th className="px-3 font-medium">Category</th><th className="px-3 font-medium">Price</th><th className="px-3 font-medium">Stock</th><th className="px-3 font-medium">Sold lines</th><th className="px-3 font-medium">Visible</th><th className="px-6 font-medium">Featured</th></tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const stock = p.variants.reduce((n, v) => n + v.stock, 0);
              return (
                <tr key={p.id} className="border-t border-ink/5 hover:bg-ink/[0.02]">
                  <td className="px-6 py-3">
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 font-medium hover:underline">
                      <ProductThumb image={p.images[0]} garment={p.garment} color={p.color} name={p.name} className="h-12 w-10 rounded-lg" />
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-3">{p.category?.name ?? "—"}</td>
                  <td className="px-3">{formatPrice(p.price)}</td>
                  <td className="px-3"><span className={stock === 0 ? "font-semibold text-rose-600" : stock < 10 ? "font-semibold text-amber-700" : ""}>{stock}</span> <span className="text-xs text-muted">/ {p.variants.length} var.</span></td>
                  <td className="px-3">{p._count.orderItems}</td>
                  <td className="px-3">
                    <form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="active" />
                      <button><Badge className={p.active ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}>{p.active ? "Live" : "Hidden"}</Badge></button>
                    </form>
                  </td>
                  <td className="px-6">
                    <form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="featured" />
                      <button><Badge className={p.featured ? "bg-amber-100 text-amber-900" : "bg-stone-100 text-stone-500"}>{p.featured ? "On rail" : "No"}</Badge></button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}
