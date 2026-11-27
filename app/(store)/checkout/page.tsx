import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/checkout-form";
import { getSettings } from "@/lib/settings";
import { getPaymentMethods } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-10 sm:px-10 sm:pt-16">
      <h1 className="font-serif text-[clamp(3rem,7vw,6.5rem)] leading-[0.95]">Checkout</h1>
      <CheckoutForm shippingFee={s.shippingFee} freeShippingThreshold={s.freeShippingThreshold} methods={getPaymentMethods()} acceptingOrders={s.acceptingOrders} />
    </div>
  );
}
