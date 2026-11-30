"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Loader2, Lock } from "lucide-react";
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
  const [method, setMethod] = React.useState(methods[0]?.id ?? "COD");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [formError, setFormError] = React.useState("");
  const [pending, startTransition] = React.useTransition();

  // Wait for the persisted bag before drawing, so the page does not jump.
  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (hydrated && list.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <p className="font-serif text-4xl">Your bag is empty</p>
        <Link href="/collections" className={buttonVariants({ className: "mt-8" })}>Shop now</Link>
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

  return (
    <form onSubmit={onSubmit} className="mt-10 grid gap-10 lg:grid-cols-[1fr_400px]" noValidate>
      <div className="space-y-10">
        <section>
          <h2 className="font-serif text-[28px] leading-none">Contact</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {field("name", "Full name", { autoComplete: "name", required: true })}
            {field("phone", "Phone (for delivery)", { autoComplete: "tel", inputMode: "tel", required: true, placeholder: "03xx xxxxxxx" })}
            <div className="sm:col-span-2">{field("email", "Email (for order updates)", { type: "email", autoComplete: "email", placeholder: "Optional" })}</div>
          </div>
        </section>
        <section>
          <h2 className="font-serif text-[28px] leading-none">Delivery address</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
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
          <h2 className="font-serif text-[28px] leading-none">Payment</h2>
          <div className="mt-5 space-y-3">
            {methods.map((m) => (
              <label key={m.id} className={cn("flex cursor-pointer items-center gap-4 rounded-[2px] border p-5 transition", method === m.id ? "border-ink bg-cream" : "border-line")}>
                <input type="radio" name="paymentMethod" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-[var(--color-ink)]" />
                <Banknote className="h-6 w-6 text-ink/60" />
                <div>
                  <div className="font-medium">{m.label}</div>
                  <div className="text-sm text-muted">{m.description}</div>
                </div>
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-[2px] border border-line bg-cream p-6 sm:p-8 lg:sticky lg:top-[104px]">
        <h2 className="font-serif text-[28px] leading-none">Order summary</h2>
        <ul className="mt-6 space-y-4">
          {list.map((i) => (
            <li key={i.variantId} className="flex gap-3">
              <div className="relative">
                <ProductThumb image={i.image} garment={i.garment} color={i.colorHex} name={i.name} className="h-20 w-16" sizes="64px" />
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-[2px] bg-ink text-[10px] text-paper">{i.quantity}</span>
              </div>
              <div className="flex-1 text-sm">
                <div className="font-medium">{i.name}</div>
                <div className="text-muted">{i.colorName} · {i.size}</div>
              </div>
              <div className="text-sm font-medium">{formatPrice(i.price * i.quantity)}</div>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{shipping === 0 ? "Free" : formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-lg font-semibold"><dt>Total</dt><dd data-testid="checkout-total">{formatPrice(subtotal + shipping)}</dd></div>
        </dl>
        {formError && <p className="mt-4 bg-rose-50 p-3 text-sm text-rose-700" role="alert">{formError}</p>}
        {!acceptingOrders && <p className="mt-4 bg-amber-50 p-3 text-sm text-amber-800">We are not taking new orders right now.</p>}
        <Button type="submit" size="lg" className="mt-6 w-full" disabled={pending || !hydrated || !acceptingOrders} data-testid="place-order">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
          {pending ? "Placing order…" : `Place order · ${formatPrice(subtotal + shipping)}`}
        </Button>
        <p className="mt-3 text-center text-xs text-muted">You pay in cash when your parcel arrives.</p>
      </aside>
    </form>
  );
}
