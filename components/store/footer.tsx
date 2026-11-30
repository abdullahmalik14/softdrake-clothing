import Link from "next/link";
import { site } from "@/lib/config";
import { NewsletterForm } from "@/components/store/newsletter-form";

const SOCIAL_LABEL: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", x: "X", youtube: "YouTube", pinterest: "Pinterest" };

export function Footer({ categories }: { categories: { name: string; slug: string }[] }) {
  const socials = Object.entries(site.social).filter(([, url]) => url);
  const linkCls = "text-paper/70 transition-colors hover:text-paper";
  return (
    <footer className="relative mt-16 flex flex-1 flex-col bg-ink text-paper">
      <div className="container-wide pt-20">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-paper/50">Newsletter</p>
            <h2 className="mt-5 max-w-md font-serif text-4xl leading-[1.05] sm:text-5xl">First to know when the cold drops land.</h2>
            <div className="mt-8 max-w-md">
              <NewsletterForm />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-7">
            <div>
              <h3 className="eyebrow text-paper/40">Shop</h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li><Link href="/collections" className={linkCls}>All collections</Link></li>
                <li><Link href="/new-in" className={linkCls}>New in</Link></li>
                <li><Link href="/lookbook" className={linkCls}>Lookbook</Link></li>
                {categories.map((c) => (
                  <li key={c.slug}><Link href={`/collections?category=${c.slug}`} className={linkCls}>{c.name}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="eyebrow text-paper/40">Help</h3>
              <ul className="mt-5 space-y-3 text-sm">
                <li><Link href="/track" className={linkCls}>Track your order</Link></li>
                <li><Link href="/shipping" className={linkCls}>Shipping</Link></li>
                <li><Link href="/returns" className={linkCls}>{site.commerce.returnDays}-day size exchange</Link></li>
                <li><Link href="/size-guide" className={linkCls}>Size guide</Link></li>
                <li><Link href="/the-house" className={linkCls}>The house</Link></li>
                <li><Link href="/contact" className={linkCls}>Contact</Link></li>
                <li><a href={`mailto:${site.contact.email}`} className={linkCls}>{site.contact.email}</a></li>
                <li><a href={`tel:${site.contact.phone.replace(/\s/g, "")}`} className={linkCls}>{site.contact.phone}</a></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h3 className="eyebrow text-paper/40">Visit</h3>
              <ul className="mt-5 space-y-3 text-sm text-paper/70">
                <li>{site.contact.address}</li>
                <li>{site.contact.hours}</li>
              </ul>
              {socials.length > 0 && (
                <ul className="mt-6 space-y-3 text-sm">
                  {socials.map(([name, url]) => (
                    <li key={name}>
                      <a href={url} target="_blank" rel="noreferrer" className={linkCls}>{SOCIAL_LABEL[name] ?? name} ↗</a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="container-wide mt-20 overflow-hidden" data-testid="footer-wordmark">
        <p className="select-none whitespace-nowrap text-center font-serif italic leading-[0.9] tracking-[-0.04em] text-paper/[0.1] text-[clamp(4rem,19vw,19rem)]" aria-hidden>
          {site.brand.shortName.toLowerCase()}
        </p>
      </div>
      <div className="container-wide mt-auto flex flex-col gap-2 border-t border-paper/10 py-6 text-xs text-paper/40 sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} {site.brand.name}. All rights reserved.</span>
        <span>{site.brand.tagline}</span>
      </div>
    </footer>
  );
}
