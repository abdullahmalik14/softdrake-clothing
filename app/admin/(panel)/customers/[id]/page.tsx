import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { customerForAdmin, isDemoId } from "@/lib/admin-source";
import { formatPrice, site } from "@/lib/config";
import { AdminCard } from "@/components/admin/ui";
import { CustomerForm } from "@/components/admin/forms";
import { StatusBadge } from "@/components/admin/status-badge";

export const metadata = { title: "Customer" };

export default async function CustomerPage({ params }: PageProps<"/admin/customers/[id]">) {
  const { id } = await params;
  const c = await customerForAdmin(id);
  if (!c) notFound();
  const valid = c.orders.filter((o) => o.status !== "CANCELLED" && o.status !== "RETURNED");
  const spend = valid.reduce((n, o) => n + o.total, 0);
  const items = valid.reduce((n, o) => n + o.items.reduce((m, i) => m + i.quantity, 0), 0);
  const wa = c.phone.replace(/\D/g, "").replace(/^0/, "92");
  return (
    <>
      <Link href="/admin/customers" className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Customers</Link>
      <p className="admin-kicker mb-2">Customer book</p>
      <h1 className="font-serif text-[40px] leading-none tracking-tight">{c.name}</h1>
      <p className="mt-2 text-sm text-[color:var(--admin-muted)]">
        <a href={`tel:${c.phone}`}>{c.phone}</a> · <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="text-[color:var(--admin-ink)] underline">WhatsApp</a>
        {c.email && <> · <a href={`mailto:${c.email}`}>{c.email}</a></>} · {c.address}, {c.city}
      </p>
      {isDemoId(c.id) && (
        <p className="mt-5 border border-[color:var(--admin-line)] bg-[color:var(--admin-panel)] px-4 py-2.5 text-[13px] text-[color:var(--admin-sage)]">
          This is a demo client record. Notes saved here are not written to the database.
        </p>
      )}
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        {[["Orders", String(c.orders.length)], ["Total spend", formatPrice(spend)], ["Items bought", String(items)], ["Customer since", c.createdAt.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone, month: "short", year: "numeric" })]].map(([l, v]) => (
          <AdminCard key={l}><p className="admin-kicker">{l}</p><p className="mt-2 font-serif text-[28px] leading-none">{v}</p></AdminCard>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <AdminCard className="p-0">
          <div className="px-6 pt-6"><p className="admin-kicker">History</p><h2 className="mt-1 font-serif text-2xl">Orders</h2></div>
          <table className="admin-table">
            <tbody>
              {c.orders.map((o) => (
                <tr key={o.id} >
                  <td className="px-6 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono font-medium hover:underline">{o.number}</Link><div className="text-xs text-muted">{o.items.map((i) => `${i.name} (${i.size})`).join(", ")}</div></td>
                  <td className="whitespace-nowrap px-3 text-muted">{o.createdAt.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone })}</td>
                  <td className="px-3"><StatusBadge status={o.status} /></td>
                  <td className="whitespace-nowrap px-6 text-right font-medium tabular-nums">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminCard>
        <AdminCard className="h-fit">
          <p className="admin-kicker">Notes</p><h2 className="mb-4 mt-1 font-serif text-2xl">The book</h2>
          <CustomerForm customer={{ id: c.id, notes: c.notes, tags: c.tags }} />
        </AdminCard>
      </div>
    </>
  );
}
