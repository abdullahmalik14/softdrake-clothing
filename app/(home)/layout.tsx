import { CartDrawer } from "@/components/store/cart-drawer";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

/** The home page has its own rail-style navigation and footer, so it lives outside the store layout. */
export default async function HomeLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <div className="home-root flex-1">
      {children}
      <CartDrawer freeShippingThreshold={settings.freeShippingThreshold} />
    </div>
  );
}
