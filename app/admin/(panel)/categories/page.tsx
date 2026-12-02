import { categoriesForAdmin, isAdminDemo, isDemoId } from "@/lib/admin-source";
import { deleteCategory } from "@/app/actions/admin";
import { AdminCard, DemoMark } from "@/components/admin/ui";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryForm } from "@/components/admin/forms";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const categories = await categoriesForAdmin();
  return (
    <>
      <PageHeader title="Categories" description="Shown in the store menu, filters and footer." eyebrow="The rail" />
      <DemoMark show={isAdminDemo()} />
      <AdminCard className="mb-6">
        <p className="admin-kicker">New</p><h2 className="mb-4 mt-1 font-serif text-2xl">Add a category</h2>
        <CategoryForm />
      </AdminCard>
      <div className="space-y-3">
        {categories.map((c) => (
          <AdminCard key={c.id} className="p-5">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-muted">{c.productCount} products · /collections?category={c.slug}</span>
              {!isDemoId(c.id) && (
                <form action={deleteCategory}>
                  <input type="hidden" name="id" value={c.id} />
                  <ConfirmButton message={`Delete "${c.name}"? Its products stay but lose this category.`}>Delete</ConfirmButton>
                </form>
              )}
            </div>
            <CategoryForm category={c} />
          </AdminCard>
        ))}
      </div>
    </>
  );
}
