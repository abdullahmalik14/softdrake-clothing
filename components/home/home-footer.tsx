import Link from "next/link";
import { site } from "@/lib/config";

const SOCIAL_LABEL: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", x: "X", youtube: "YouTube", pinterest: "Pinterest" };

/** Forest footer: four columns, then the wordmark filled with cloth, full width. */
export function HomeFooter({ categories }: { categories: { name: string; slug: string }[] }) {
  const socials = Object.entries(site.social).filter(([, url]) => url);
  const link = "text-paper/85 transition-colors hover:text-paper";
  const head = "mono-label text-[9px] text-paper/45";
  return (
    <footer className="relative overflow-hidden bg-ink text-paper" data-nav-dark="true" data-testid="home-footer">
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 px-6 pt-16 sm:px-10 md:grid-cols-4 md:pt-24">
        <div>
          <h3 className={head}>Shop</h3>
          <ul className="mt-5 space-y-2.5 text-[13px]">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/collections?category=${c.slug}`} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={head}>Studio</h3>
          <ul className="mt-5 space-y-2.5 text-[13px]">
            <li><Link href="/the-house" className={link}>The house</Link></li>
            <li><Link href="/lookbook" className={link}>Lookbook</Link></li>
            <li><Link href="/new-in" className={link}>New in</Link></li>
            <li><Link href="/collections" className={link}>All pieces</Link></li>
          </ul>
        </div>
        <div>
          <h3 className={head}>Help</h3>
          <ul className="mt-5 space-y-2.5 text-[13px]">
            <li><Link href="/shipping" className={link}>Shipping</Link></li>
            <li><Link href="/returns" className={link}>{site.commerce.returnDays}-day exchange</Link></li>
            <li><Link href="/size-guide" className={link}>Size guide</Link></li>
            <li><Link href="/track" className={link}>Track an order</Link></li>
            <li><Link href="/contact" className={link}>Contact</Link></li>
          </ul>
        </div>
        <div>
          <h3 className={head}>Visit</h3>
          <ul className="mt-5 space-y-2.5 text-[13px] text-paper/85">
            <li>{site.contact.address}</li>
            <li>{site.contact.hours}</li>
            <li>
              <a href={`mailto:${site.contact.email}`} className={link}>{site.contact.email}</a>
            </li>
          </ul>
          {socials.length > 0 && (
            <ul className="mt-5 space-y-2.5 text-[13px]">
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noreferrer" className={link}>{SOCIAL_LABEL[name] ?? name} ↗</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-16 px-4 sm:px-8 md:mt-20" aria-hidden data-testid="footer-wordmark">
        <svg viewBox="0 0 1000 196" className="block h-auto w-full">
          <defs>
            <clipPath id="sd-wordmark">
              <text x="500" y="186" textAnchor="middle" fontSize="246" fontWeight={900} textLength="1000" lengthAdjust="spacingAndGlyphs" style={{ fontFamily: "var(--font-sans-face), Inter, sans-serif" }}>
                softdrake
              </text>
            </clipPath>
          </defs>
          <image href="/home/fabric.webp" x="-20" y="-160" width="1040" height="585" preserveAspectRatio="xMidYMid slice" clipPath="url(#sd-wordmark)" />
        </svg>
      </div>
      <div className="mt-6 flex flex-col gap-1 border-t border-paper/15 px-6 py-5 text-[11px] text-paper/50 sm:flex-row sm:justify-between sm:px-10">
        <span>© {new Date().getFullYear()} {site.brand.name}</span>
        <span>Cut in small runs. Prices in {site.commerce.currency}, cash on delivery nationwide.</span>
      </div>
    </footer>
  );
}
