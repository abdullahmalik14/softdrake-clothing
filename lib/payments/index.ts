/**
 * Payment providers.
 *
 * Today the store only supports Cash on Delivery. To add a gateway later
 * (Stripe, PayFast, JazzCash, Easypaisa, Safepay...), create a provider that
 * implements `PaymentProvider`, add it to `PROVIDERS`, and enable it in
 * `site.config.json` / settings. Checkout already calls `startPayment()`.
 */
import { site } from "@/lib/config";

export type PaymentMethodId = "COD";

export interface PaymentStartResult {
  /** "none" = nothing to do (COD). "redirect" = send the shopper to url. */
  action: "none" | "redirect";
  url?: string;
  paymentStatus: "UNPAID" | "PENDING" | "PAID";
}

export interface PaymentProvider {
  id: PaymentMethodId;
  label: string;
  description: string;
  enabled: () => boolean;
  start: (order: { id: string; number: string; total: number }) => Promise<PaymentStartResult>;
}

const cod: PaymentProvider = {
  id: "COD",
  label: "Cash on Delivery",
  description: "Pay in cash when your order arrives.",
  enabled: () => site.commerce.codEnabled,
  start: async () => ({ action: "none", paymentStatus: "UNPAID" }),
};

const PROVIDERS: Record<PaymentMethodId, PaymentProvider> = { COD: cod };

export function getPaymentMethods() {
  return Object.values(PROVIDERS)
    .filter((p) => p.enabled())
    .map(({ id, label, description }) => ({ id, label, description }));
}

export function getProvider(id: string): PaymentProvider | null {
  const p = PROVIDERS[id as PaymentMethodId];
  return p && p.enabled() ? p : null;
}
