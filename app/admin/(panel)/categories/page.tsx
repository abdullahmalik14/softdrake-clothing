import { db } from "@/lib/db";
import { deleteCategory } from "@/app/actions/admin";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryForm } from "@/components/admin/forms";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="Categories" description="Shown in the store menu, filters and footer." />
      <Card className="mb-6">
        <h2 className="mb-4 font-medium">Add category</h2>
        <CategoryForm />
      </Card>
      <div className="space-y-3">
        {categories.map((c) => (
          <Card key={c.id} className="p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-muted">{c._count.products} products · /shop?category={c.slug}</span>
              <form action={deleteCategory}>
                <input type="hidden" name="id" value={c.id} />
                <ConfirmButton message={`Delete "${c.name}"? Its products stay but lose this category.`}>Delete</ConfirmButton>
              </form>
            </div>
            <CategoryForm category={c} />
          </Card>
        ))}
      </div>
    </>
  );
}
