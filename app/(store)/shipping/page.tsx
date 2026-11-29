import type { Metadata } from "next";
import { InfoPage } from "@/components/store/info-page";
import { formatPrice, site } from "@/lib/config";

export const metadata: Metadata = { title: "Shipping" };

export default function ShippingPage() {
  return (
    <InfoPage
      eyebrow="Help"
      title="Shipping"
      lede="We deliver across Pakistan. You pay in cash when the parcel arrives."
    >
      <section>
        <h2 className="font-serif text-3xl text-ink">Cash on delivery</h2>
        <p className="mt-3">No card is needed. After you place an order we call to confirm the address, then dispatch it. Keep the exact amount ready for the rider.</p>
      </section>
      <section>
        <h2 className="font-serif text-3xl text-ink">Fees</h2>
        <p className="mt-3">
          Shipping is {formatPrice(site.commerce.shippingFee)}. Orders over {formatPrice(site.commerce.freeShippingThreshold)} ship free. The fee is shown on the checkout page before you confirm.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-3xl text-ink">Tracking</h2>
        <p className="mt-3">Every order has a number. Use Track order with the phone or email from checkout to see when it is packed, dispatched, and out for delivery.</p>
      </section>
    </InfoPage>
  );
}
