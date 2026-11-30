import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/checkout-form";
import { getSettings } from "@/lib/settings";
import { getPaymentMethods } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const s = await getSettings();
  return (
    <div className="container-wide pt-10 sm:pt-16">
      <CheckoutForm
        shippingFee={s.shippingFee}
        freeShippingThreshold={s.freeShippingThreshold}
        methods={getPaymentMethods()}
        acceptingOrders={s.acceptingOrders}
      />
    </div>
  );
}
