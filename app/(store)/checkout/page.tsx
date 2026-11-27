import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/checkout-form";
import { getSettings } from "@/lib/settings";
import { getPaymentMethods } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
      <h1 className="font-serif text-5xl sm:text-7xl">Checkout</h1>
      <CheckoutForm shippingFee={s.shippingFee} freeShippingThreshold={s.freeShippingThreshold} methods={getPaymentMethods()} acceptingOrders={s.acceptingOrders} />
    </div>
  );
}
