import "server-only";
import { db } from "@/lib/db";
import { site } from "@/lib/config";

export type StoreSettings = {
  shippingFee: number;
  freeShippingThreshold: number;
  announcement: string;
  notifyEmail: string;
  acceptingOrders: boolean;
};

export const DEFAULT_SETTINGS: StoreSettings = {
  shippingFee: site.commerce.shippingFee,
  freeShippingThreshold: site.commerce.freeShippingThreshold,
  announcement: `Free shipping on orders over ${site.commerce.currencySymbol} ${site.commerce.freeShippingThreshold.toLocaleString("en")} · Cash on delivery nationwide`,
  notifyEmail: "",
  acceptingOrders: true,
};

export async function getSettings(): Promise<StoreSettings> {
  try {
    const row = await db.setting.findUnique({ where: { key: "store" } });
    const value = (row?.value ?? {}) as Partial<StoreSettings>;
    return { ...DEFAULT_SETTINGS, ...value };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(next: StoreSettings) {
  await db.setting.upsert({
    where: { key: "store" },
    create: { key: "store", value: next },
    update: { value: next },
  });
}

export function shippingFor(subtotal: number, s: StoreSettings) {
  if (subtotal <= 0) return 0;
  return subtotal >= s.freeShippingThreshold ? 0 : s.shippingFee;
}
