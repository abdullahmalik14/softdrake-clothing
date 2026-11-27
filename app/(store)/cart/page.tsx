import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Your bag" };

export default async function CartPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-10 sm:px-10 sm:pt-16">
      <h1 className="font-serif text-[clamp(3rem,7vw,6.5rem)] leading-[0.95]">Your bag</h1>
      <CartView shippingFee={s.shippingFee} freeShippingThreshold={s.freeShippingThreshold} />
    </div>
  );
}
