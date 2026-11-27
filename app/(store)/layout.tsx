import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { CartDrawer } from "@/components/store/cart-drawer";
import { getCategories } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: LayoutProps<"/">) {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const cats = categories.map((c) => ({ name: c.name, slug: c.slug }));
  return (
    <>
      <Header categories={cats} announcement={settings.announcement} />
      <main className="flex-1">{children}</main>
      <Footer categories={cats} />
      <CartDrawer freeShippingThreshold={settings.freeShippingThreshold} />
    </>
  );
}
