import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Your bag" };

export default async function CartPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
      <h1 className="font-serif text-5xl sm:text-7xl">Your bag</h1>
      <CartView shippingFee={s.shippingFee} freeShippingThreshold={s.freeShippingThreshold} />
    </div>
  );
}
