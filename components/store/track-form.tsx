"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { trackOrder } from "@/app/actions/track";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { OrderDetails } from "@/components/store/order-details";

export function TrackForm({ defaultOrder }: { defaultOrder?: string }) {
  const [state, setState] = useState<Awaited<ReturnType<typeof trackOrder>>>({ error: "", order: null });
  const [pending, startTransition] = useTransition();
  // onSubmit (not form action) so the typed values are kept after a failed lookup
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => setState(await trackOrder(state, fd)));
  }
  return (
    <>
      <form onSubmit={onSubmit} className="mt-10 grid max-w-3xl gap-4 rounded-[2px] border border-line bg-cream p-6 sm:p-8 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <Label htmlFor="order">Order number</Label>
          <Input id="order" name="order" defaultValue={defaultOrder} placeholder="SDC-123456" required />
        </div>
        <div>
          <Label htmlFor="contact">Phone or email</Label>
          <Input id="contact" name="contact" placeholder="Used at checkout" required />
        </div>
        <Button type="submit" disabled={pending} data-testid="track-submit">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Track
        </Button>
        {state.error && <p className="text-sm text-rose-600 sm:col-span-3">{state.error}</p>}
      </form>
      {state.order && (
        <div className="mt-10">
          <p className="mb-4 font-mono text-sm text-muted">{state.order.number}</p>
          <OrderDetails order={state.order} />
        </div>
      )}
    </>
  );
}
