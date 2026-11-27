"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { updateOrder } from "@/app/actions/admin";
import { useFormAction } from "@/hooks/use-form-action";
import { ORDER_STATUSES, STATUS_LABEL } from "@/lib/order-status";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Label, Select, Textarea } from "@/components/ui/input";

export function OrderForm({
  order,
}: {
  order: { id: string; status: string; courier: string; trackingNumber: string; trackingUrl: string; adminNotes: string; paymentStatus: string; hasEmail: boolean };
}) {
  const { state, pending, onSubmit } = useFormAction(updateOrder);
  useEffect(() => {
    if (state.ok && state.message) toast.success(state.message);
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form onSubmit={onSubmit} className="space-y-4" data-testid="order-form">
      <input type="hidden" name="id" value={order.id} />
      <div>
        <Label htmlFor="status">Status</Label>
        <Select id="status" name="status" defaultValue={order.status}>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </Select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="courier">Courier</Label>
          <Input id="courier" name="courier" defaultValue={order.courier} placeholder="TCS, Leopards, M&P, PostEx…" list="couriers" />
          <datalist id="couriers">
            {["TCS", "Leopards Courier", "M&P", "PostEx", "Trax", "BlueEx", "Call Courier", "Rider"].map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div>
          <Label htmlFor="trackingNumber">Tracking number</Label>
          <Input id="trackingNumber" name="trackingNumber" defaultValue={order.trackingNumber} />
        </div>
      </div>
      <div>
        <Label htmlFor="trackingUrl">Courier tracking link</Label>
        <Input id="trackingUrl" name="trackingUrl" defaultValue={order.trackingUrl} placeholder="https://…" />
      </div>
      <div>
        <Label htmlFor="paymentStatus">Payment</Label>
        <Select id="paymentStatus" name="paymentStatus" defaultValue={order.paymentStatus}>
          <option value="UNPAID">Unpaid (cash due on delivery)</option>
          <option value="PAID">Paid / cash collected</option>
          <option value="REFUNDED">Refunded</option>
        </Select>
      </div>
      <div>
        <Label htmlFor="eventNote">Timeline note (shown to customer)</Label>
        <Input id="eventNote" name="eventNote" placeholder="e.g. Called customer, confirmed address" />
      </div>
      <div>
        <Label htmlFor="adminNotes">Internal notes (admin only)</Label>
        <Textarea id="adminNotes" name="adminNotes" defaultValue={order.adminNotes} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox name="notify" defaultChecked={order.hasEmail} disabled={!order.hasEmail} /> Email the customer about a status change
        {!order.hasEmail && <span className="text-xs text-muted">(no email on this order)</span>}
      </label>
      <Button type="submit" disabled={pending} className="w-full" data-testid="order-save">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />} Save order
      </Button>
    </form>
  );
}
