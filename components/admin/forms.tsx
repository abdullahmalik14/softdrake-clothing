"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { saveCategory, updateCustomer, updateSettings, type ActionState } from "@/app/actions/admin";
import { useFormAction } from "@/hooks/use-form-action";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Label, Textarea } from "@/components/ui/input";

function useToast(state: ActionState) {
  useEffect(() => {
    if (state.ok && state.message) toast.success(state.message);
    if (state.error) toast.error(state.error);
  }, [state]);
}

export function CategoryForm({ category }: { category?: { id: string; name: string; slug: string; description: string; sortOrder: number } }) {
  const { state, pending, onSubmit } = useFormAction(saveCategory);
  const ref = useRef<HTMLFormElement>(null);
  useToast(state);
  useEffect(() => {
    if (state.ok && !category) ref.current?.reset();
  }, [state, category]);
  return (
    <form ref={ref} onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_2fr_80px_auto] sm:items-end">
      {category && <input type="hidden" name="id" value={category.id} />}
      <div><Label>Name</Label><Input name="name" defaultValue={category?.name} required /></div>
      <div><Label>Slug</Label><Input name="slug" defaultValue={category?.slug} placeholder="auto" /></div>
      <div><Label>Description</Label><Input name="description" defaultValue={category?.description} /></div>
      <div><Label>Order</Label><Input name="sortOrder" type="number" defaultValue={category?.sortOrder ?? 0} /></div>
      <Button type="submit" size="sm" className="h-11" disabled={pending}>{pending && <Loader2 className="h-4 w-4 animate-spin" />}{category ? "Save" : "Add"}</Button>
    </form>
  );
}

export function CustomerForm({ customer }: { customer: { id: string; notes: string; tags: string[] } }) {
  const { state, pending, onSubmit } = useFormAction(updateCustomer);
  useToast(state);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="id" value={customer.id} />
      <div><Label>Tags (comma separated)</Label><Input name="tags" defaultValue={customer.tags.join(", ")} placeholder="VIP, wholesale, Karachi" /></div>
      <div><Label>Notes</Label><Textarea name="notes" defaultValue={customer.notes} rows={6} placeholder="Preferences, sizes, call history…" /></div>
      <Button type="submit" disabled={pending} className="w-full">{pending && <Loader2 className="h-4 w-4 animate-spin" />} Save customer</Button>
    </form>
  );
}

export function SettingsForm({ settings }: { settings: { shippingFee: number; freeShippingThreshold: number; announcement: string; notifyEmail: string; acceptingOrders: boolean } }) {
  const { state, pending, onSubmit } = useFormAction(updateSettings);
  useToast(state);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label>Shipping fee</Label><Input name="shippingFee" type="number" min={0} defaultValue={settings.shippingFee} /></div>
        <div><Label>Free shipping from</Label><Input name="freeShippingThreshold" type="number" min={0} defaultValue={settings.freeShippingThreshold} /></div>
      </div>
      <div><Label>Announcement bar</Label><Input name="announcement" defaultValue={settings.announcement} placeholder="Empty = rotate messages from site.config.json · separate several with ·" /></div>
      <div><Label>New-order notification email</Label><Input name="notifyEmail" type="email" defaultValue={settings.notifyEmail} placeholder="Defaults to ADMIN_NOTIFY_EMAIL" /></div>
      <label className="flex items-center gap-2 text-sm"><Checkbox name="acceptingOrders" defaultChecked={settings.acceptingOrders} /> Accepting new orders</label>
      <Button type="submit" disabled={pending}>{pending && <Loader2 className="h-4 w-4 animate-spin" />} Save settings</Button>
    </form>
  );
}
