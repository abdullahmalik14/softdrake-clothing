import "server-only";
import { fail, supabase } from "@/lib/db";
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
  // Empty = rotate the announcements from site.config.json. Separate several with " · ".
  announcement: "",
  notifyEmail: "",
  acceptingOrders: true,
};

export async function getSettings(): Promise<StoreSettings> {
  try {
    const { data, error } = await supabase().from("settings").select("value").eq("key", "store").maybeSingle();
    fail(error);
    const value = (data?.value ?? {}) as Partial<StoreSettings>;
    return { ...DEFAULT_SETTINGS, ...value };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(next: StoreSettings) {
  const { error } = await supabase().from("settings").upsert({ key: "store", value: next }, { onConflict: "key" });
  fail(error);
}

export function shippingFor(subtotal: number, s: StoreSettings) {
  if (subtotal <= 0) return 0;
  return subtotal >= s.freeShippingThreshold ? 0 : s.shippingFee;
}
