import Link from "next/link";
import { site } from "@/lib/config";

export function Footer({ categories }: { categories: { name: string; slug: string }[] }) {
  const socials = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-paper grain">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="text-2xl font-extrabold tracking-[0.34em]">{site.brand.logoText}</div>
          <div className="text-[10px] font-semibold tracking-[0.6em] text-[color:var(--color-accent)]">{site.brand.logoSubText}</div>
          <p className="mt-6 max-w-sm font-serif text-2xl italic text-paper/80">{site.brand.tagline}</p>
          <p className="mt-4 max-w-sm text-sm text-paper/60">{site.brand.description}</p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/50">Shop</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-[color:var(--color-accent)]">All products</Link></li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop?category=${c.slug}`} className="hover:text-[color:var(--color-accent)]">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/50">Help</h3>
          <ul className="mt-4 space-y-2 text-sm text-paper/80">
            <li><Link href="/track" className="hover:text-[color:var(--color-accent)]">Track your order</Link></li>
            <li>{site.contact.phone}</li>
            <li><a href={`mailto:${site.contact.email}`} className="hover:text-[color:var(--color-accent)]">{site.contact.email}</a></li>
            <li>{site.contact.hours}</li>
            <li>{site.commerce.returnDays}-day easy returns</li>
          </ul>
          {socials.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3 text-xs uppercase tracking-[0.18em]">
              {socials.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer" className="rounded-full border border-paper/20 px-3 py-1.5 hover:border-[color:var(--color-accent)] hover:text-[color:var(--color-accent)]">
                  {name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-paper/10 py-6 text-center text-xs text-paper/40">
        © {new Date().getFullYear()} {site.brand.name}. All rights reserved.
      </div>
    </footer>
  );
}
