import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { formatPrice, site } from "@/lib/config";
import { Card } from "@/components/ui/card";
import { CustomerForm } from "@/components/admin/forms";
import { StatusBadge } from "@/components/admin/status-badge";

export const metadata = { title: "Customer" };

export default async function CustomerPage({ params }: PageProps<"/admin/customers/[id]">) {
  const { id } = await params;
  const c = await db.customer.findUnique({ where: { id }, include: { orders: { orderBy: { createdAt: "desc" }, include: { items: true } } } });
  if (!c) notFound();
  const valid = c.orders.filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED");
  const spend = valid.reduce((n, o) => n + o.total, 0);
  const items = valid.reduce((n, o) => n + o.items.reduce((m, i) => m + i.quantity, 0), 0);
  const wa = c.phone.replace(/\D/g, "").replace(/^0/, "92");
  return (
    <>
      <Link href="/admin/customers" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Customers</Link>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{c.name}</h1>
      <p className="mt-1 text-sm text-muted">
        <a href={`tel:${c.phone}`}>{c.phone}</a> · <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="text-emerald-700 underline">WhatsApp</a>
        {c.email && <> · <a href={`mailto:${c.email}`}>{c.email}</a></>} · {c.address}, {c.city}
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {[["Orders", String(c.orders.length)], ["Total spend", formatPrice(spend)], ["Items bought", String(items)], ["Customer since", c.createdAt.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone, month: "short", year: "numeric" })]].map(([l, v]) => (
          <Card key={l}><p className="text-xs uppercase tracking-[0.14em] text-muted">{l}</p><p className="mt-2 text-2xl font-semibold">{v}</p></Card>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card className="p-0">
          <h2 className="p-6 pb-2 font-medium">Order history</h2>
          <table className="w-full text-sm">
            <tbody>
              {c.orders.map((o) => (
                <tr key={o.id} className="border-t border-ink/5">
                  <td className="px-6 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-medium hover:underline">{o.number}</Link><div className="text-xs text-muted">{o.items.map((i) => `${i.name} (${i.size})`).join(", ")}</div></td>
                  <td className="px-3 text-muted">{o.createdAt.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone })}</td>
                  <td className="px-3"><StatusBadge status={o.status} /></td>
                  <td className="px-6 text-right font-medium">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="h-fit">
          <h2 className="mb-4 font-medium">CRM notes</h2>
          <CustomerForm customer={{ id: c.id, notes: c.notes, tags: c.tags }} />
        </Card>
      </div>
    </>
  );
}
