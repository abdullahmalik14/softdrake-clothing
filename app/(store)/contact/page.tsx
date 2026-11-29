import type { Metadata } from "next";
import { InfoPage } from "@/components/store/info-page";
import { site } from "@/lib/config";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  const wa = site.contact.whatsapp.replace(/\D/g, "");
  return (
    <InfoPage
      eyebrow="The house"
      title="Contact"
      lede="Orders, sizing, and exchanges. We answer during studio hours."
    >
      <dl className="grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Email</dt>
          <dd className="mt-2"><a className="border-b border-ink" href={`mailto:${site.contact.email}`}>{site.contact.email}</a></dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Phone</dt>
          <dd className="mt-2"><a className="border-b border-ink" href={`tel:${site.contact.phone.replace(/\s/g, "")}`}>{site.contact.phone}</a></dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">WhatsApp</dt>
          <dd className="mt-2"><a className="border-b border-ink" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">Message us</a></dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Studio</dt>
          <dd className="mt-2">{site.contact.address}<br />{site.contact.hours}</dd>
        </div>
      </dl>
    </InfoPage>
  );
}
