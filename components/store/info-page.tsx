import Link from "next/link";
import { site } from "@/lib/config";

export function InfoPage({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <article className="container-wide grid gap-10 pb-24 pt-12 sm:pt-20 lg:grid-cols-12 lg:gap-16">
      <header className="lg:col-span-5">
        <p className="eyebrow text-muted">{eyebrow}</p>
        <h1 className="mt-4 font-serif text-[clamp(3rem,6vw,5.5rem)] leading-[0.95]">{title}</h1>
        <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink/75">{lede}</p>
      </header>
      <div className="lg:col-span-6 lg:col-start-7 lg:pt-4">
      <div className="max-w-2xl space-y-10 text-[15px] leading-relaxed text-ink/80">{children}</div>
      <p className="mt-16 text-sm text-muted">
        Questions? <a className="border-b border-ink/30 text-ink" href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
        {" · "}
        <Link href="/track" className="border-b border-ink/30 text-ink">Track an order</Link>
      </p>
      </div>
    </article>
  );
}
