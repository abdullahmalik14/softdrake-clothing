import type { Metadata } from "next";
import { InfoPage } from "@/components/store/info-page";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "The house", description: site.brand.description };

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="The house"
      title="Winter, cut quietly."
      lede="SoftDrake makes heavyweight winter clothes for the city. Fewer pieces, better cloth, a fit you can wear for years."
    >
      <section>
        <h2 className="font-serif text-3xl text-ink">What we make</h2>
        <p className="mt-3">
          Jackets, hoodies, sweatshirts, knits, tees and trousers. Cloth is chosen for weight and hand-feel: brushed fleece, quilted shells, dense rib knits. Colour stays quiet — sand, chalk, charcoal, black, camel.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-3xl text-ink">How you buy</h2>
        <p className="mt-3">
          Every order is cash on delivery. We call to confirm, pack the piece, and hand it to a courier. You pay the rider when it arrives. Wrong size? Exchange it within {site.commerce.returnDays} days.
        </p>
      </section>
      <section>
        <h2 className="font-serif text-3xl text-ink">Where we are</h2>
        <p className="mt-3">
          {site.contact.address}. {site.contact.hours}. Write to {site.contact.email} or call {site.contact.phone}.
        </p>
      </section>
    </InfoPage>
  );
}
