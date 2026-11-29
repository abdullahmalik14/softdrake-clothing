import type { Metadata } from "next";
import { InfoPage } from "@/components/store/info-page";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Exchanges" };

export default function ReturnsPage() {
  return (
    <InfoPage
      eyebrow="Help"
      title="Size exchange"
      lede={`Wrong size? Tell us within ${site.commerce.returnDays} days of delivery and we will swap it.`}
    >
      <section>
        <h2 className="font-serif text-3xl text-ink">What we exchange</h2>
        <p className="mt-3">Unworn pieces with tags, in the original condition. We exchange for another size or colour of the same product when it is in stock.</p>
      </section>
      <section>
        <h2 className="font-serif text-3xl text-ink">How to start one</h2>
        <p className="mt-3">
          Email {site.contact.email} or WhatsApp {site.contact.phone} with your order number, the size you have, and the size you need. We will arrange the pickup.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-3xl text-ink">What we cannot take back</h2>
        <p className="mt-3">Washed or worn pieces, items without tags, and anything marked final sale in the product notes.</p>
      </section>
    </InfoPage>
  );
}
