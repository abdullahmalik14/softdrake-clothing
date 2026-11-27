import raw from "@/site.config.json";

export type SiteConfig = typeof raw;
export const site: SiteConfig = raw;

export function formatPrice(amount: number) {
  const n = new Intl.NumberFormat(site.commerce.locale, { maximumFractionDigits: 0 }).format(amount);
  return `${site.commerce.currencySymbol} ${n}`;
}
