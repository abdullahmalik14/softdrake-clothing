"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { formatPrice } from "@/lib/config";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { placeOrder } from "@/app/actions/checkout";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { ProductThumb } from "@/components/store/product-thumb";
import { cn } from "@/lib/utils";

type Method = { id: string; label: string; description: string };

export function CheckoutForm({
  shippingFee,
  freeShippingThreshold,
  methods,
  acceptingOrders,
}: {
  shippingFee: number;
  freeShippingThreshold: number;
  methods: Method[];
  acceptingOrders: boolean;
}) {
  const router = useRouter();
  const { items, clear } = useCart();
  const hydrated = useHydrated();
  const list = hydrated ? items : [];
  const subtotal = cartSubtotal(list);
  const shipping = subtotal === 0 ? 0 : subtotal >= freeShippingThreshold ? 0 : shippingFee;
  const total = subtotal + shipping;
  const toFree = Math.max(0, freeShippingThreshold - subtotal);
  const [method, setMethod] = React.useState(methods[0]?.id ?? "COD");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [formError, setFormError] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" data-testid="checkout-page" />;

  if (list.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center" data-testid="checkout-page">
        <p className="eyebrow text-muted">Checkout</p>
        <p className="mt-4 font-serif text-[clamp(2.4rem,5vw,4rem)] leading-none">Your bag is empty</p>
        <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ink/70">Add a piece from the winter line, then come back to place it on cash on delivery.</p>
        <Link href="/collections" className={buttonVariants({ className: "mt-8" })}>Continue shopping</Link>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "");
    setErrors({});
    setFormError("");
    startTransition(async () => {
      const res = await placeOrder({
        name: get("name"),
        phone: get("phone"),
        email: get("email"),
        address: get("address"),
        city: get("city"),
        postalCode: get("postalCode"),
        note: get("note"),
        website: get("website"),
        paymentMethod: method,
        items: list.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      });
      if (!res.ok) {
        setErrors(res.fieldErrors ?? {});
        setFormError(res.error);
        return;
      }
      clear();
      if (res.redirectUrl) window.location.href = res.redirectUrl;
      else router.push(`/order/${res.number}?k=${res.accessKey}&new=1`);
    });
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} aria-invalid={!!errors[name]} className={cn(errors[name] && "border-rose-500")} {...props} />
      {errors[name] && <p className="mt-1 text-xs text-rose-600">{errors[name]}</p>}
    </div>
  );

  const submitLabel = pending ? "Placing order…" : `Place order · ${formatPrice(total)}`;

  return (
    <div data-testid="checkout-page">
      <header className="grid gap-6 border-b border-ink/12 pb-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <nav className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-ink">Home</Link>
            <span>/</span>
            <span className="text-ink">Checkout</span>
          </nav>
          <p className="eyebrow mt-6 text-muted">Cash on delivery</p>
          <h1 className="mt-3 font-serif text-[clamp(3rem,6.5vw,5.75rem)] leading-[0.95]">Checkout.</h1>
        </div>
        <p className="max-w-md text-[15px] leading-relaxed text-ink/70 lg:col-span-5 lg:justify-self-end">
          Pay in cash when your parcel arrives. We call to confirm the address, then dispatch in-stock pieces in 1–2 days.
        </p>
      </header>

      <form onSubmit={onSubmit} className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] lg:items-start lg:gap-16 xl:grid-cols-[minmax(0,1fr)_420px]" noValidate>
        <div className="space-y-14">
          <section>
            <p className="eyebrow text-muted">01 · Contact</p>
            <h2 className="mt-3 font-serif text-[clamp(1.7rem,2.4vw,2.15rem)] leading-none">Who should we call?</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {field("name", "Full name", { autoComplete: "name", required: true })}
              {field("phone", "Phone (for delivery)", { autoComplete: "tel", inputMode: "tel", required: true, placeholder: "03xx xxxxxxx" })}
              <div className="sm:col-span-2">{field("email", "Email (for order updates)", { type: "email", autoComplete: "email", placeholder: "Optional" })}</div>
            </div>
          </section>

          <section>
            <p className="eyebrow text-muted">02 · Delivery</p>
            <h2 className="mt-3 font-serif text-[clamp(1.7rem,2.4vw,2.15rem)] leading-none">Where should it go?</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">{field("address", "Street address", { autoComplete: "street-address", required: true, placeholder: "House, street, area" })}</div>
              {field("city", "City", { autoComplete: "address-level2", required: true })}
              {field("postalCode", "Postal code", { autoComplete: "postal-code", placeholder: "Optional" })}
              <div className="sm:col-span-2">
                <Label htmlFor="note">Order note</Label>
                <Textarea id="note" name="note" placeholder="Landmark, delivery time… (optional)" />
              </div>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
            </div>
          </section>

          <section>
            <p className="eyebrow text-muted">03 · Payment</p>
            <h2 className="mt-3 font-serif text-[clamp(1.7rem,2.4vw,2.15rem)] leading-none">Cash on delivery</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/70">
              No card is needed. Keep the exact amount ready for the rider when your parcel arrives.
            </p>
            <div className="mt-6 space-y-3">
              {methods.map((m) => {
                const selected = method === m.id;
                return (
                  <label
                    key={m.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-4 rounded-[2px] border p-5 transition-colors",
                      selected ? "border-ink bg-ink text-paper" : "border-line bg-cream text-ink hover:border-ink/40",
                    )}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.id}
                      checked={selected}
                      onChange={() => setMethod(m.id)}
                      className="mt-1 accent-[var(--color-paper)]"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">{m.label}</span>
                        {selected && (
                          <span className={cn("text-[10px] font-semibold uppercase tracking-[0.16em]", selected ? "text-paper/70" : "text-muted")}>
                            Selected
                          </span>
                        )}
                      </div>
                      <p className={cn("mt-1 text-sm", selected ? "text-paper/75" : "text-muted")}>{m.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-[2px] border border-line bg-cream p-6 sm:p-8 lg:sticky lg:top-[104px]">
          <h2 className="font-serif text-[clamp(1.7rem,2.4vw,2.15rem)] leading-none">Order summary</h2>
          <ul className="mt-6 space-y-4">
            {list.map((i) => (
              <li key={i.variantId} className="flex gap-3">
                <div className="relative shrink-0">
                  <ProductThumb image={i.image} garment={i.garment} color={i.colorHex} name={i.name} className="h-20 w-16" sizes="64px" />
                  <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-[2px] bg-ink text-[10px] text-paper">{i.quantity}</span>
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <div className="font-medium">{i.name}</div>
                  <div className="text-muted">{i.colorName} · {i.size}</div>
                </div>
                <div className="shrink-0 text-sm font-medium">{formatPrice(i.price * i.quantity)}</div>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
            </div>
            {shipping > 0 && toFree > 0 && (
              <p className="pt-1 text-[12px] text-muted">Free shipping on orders over {formatPrice(freeShippingThreshold)} — {formatPrice(toFree)} to go.</p>
            )}
            <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-semibold">
              <dt>Total</dt>
              <dd data-testid="checkout-total">{formatPrice(total)}</dd>
            </div>
            <p className="pt-1 text-[12px] uppercase tracking-[0.14em] text-muted">Pay in cash on delivery</p>
          </dl>
          {formError && <p className="mt-4 rounded-[2px] bg-rose-50 p-3 text-sm text-rose-700" role="alert">{formError}</p>}
          {!acceptingOrders && <p className="mt-4 rounded-[2px] bg-amber-50 p-3 text-sm text-amber-800">We are not taking new orders right now.</p>}
          <Button type="submit" size="lg" className="mt-6 w-full" disabled={pending || !hydrated || !acceptingOrders} data-testid="place-order">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            {submitLabel}
          </Button>
          <p className="mt-3 text-center text-xs text-muted">You pay in cash when your parcel arrives.</p>
        </aside>
      </form>
    </div>
  );
}
