import { getSettings } from "@/lib/settings";
import { subscribersForAdmin, isAdminDemo } from "@/lib/admin-source";
import { site } from "@/lib/config";
import { AdminCard, DemoMark } from "@/components/admin/ui";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/forms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [settings, newsletter] = await Promise.all([getSettings(), subscribersForAdmin()]);
  const { subscribers, count: subscriberCount } = newsletter;
  const smtp = Boolean(process.env.SMTP_HOST);
  return (
    <>
      <PageHeader title="House rules" description="Shipping, notices and the small switches that keep the desk running." eyebrow="Settings" />
      <DemoMark show={isAdminDemo()} />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <AdminCard><SettingsForm settings={settings} /></AdminCard>
        <div className="space-y-6">
          <AdminCard className="text-sm">
            <h2 className="font-serif text-2xl">Brand (site.config.json)</h2>
            <p className="mt-2 text-muted">Brand name, logo text, contact details, social links, currency and colours live in <code className="rounded bg-ink/5 px-1">site.config.json</code> at the project root. Edit that one file and redeploy to rename the store.</p>
            <dl className="mt-4 space-y-1">
              <div className="flex justify-between"><dt className="text-muted">Brand</dt><dd>{site.brand.name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Currency</dt><dd>{site.commerce.currency} ({site.commerce.currencySymbol})</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Contact</dt><dd>{site.contact.email}</dd></div>
            </dl>
          </AdminCard>
          <AdminCard className="text-sm" data-testid="subscribers">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Newsletter subscribers</h2>
              <span className="rounded-md bg-ink/5 px-2 py-0.5 text-xs font-medium tabular-nums">{subscriberCount}</span>
            </div>
            {subscribers.length === 0 ? (
              <p className="mt-2 text-muted">No sign-ups yet. The footer form adds people here.</p>
            ) : (
              <ul className="mt-3 max-h-64 divide-y divide-ink/5 overflow-y-auto">
                {subscribers.map((s) => (
                  <li key={s.id} className="flex justify-between gap-3 py-2">
                    <span className="truncate">{s.email}</span>
                    <span className="shrink-0 text-xs text-muted">{s.createdAt.toLocaleDateString("en-GB", { timeZone: site.commerce.timeZone })}</span>
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>
          <AdminCard className="text-sm">
            <h2 className="font-serif text-2xl">Email</h2>
            <p className="mt-2">{smtp ? <span className="text-[color:var(--admin-sage)]">SMTP is configured — order emails are sent.</span> : <span className="text-[color:var(--admin-rust)]">SMTP is not configured — orders still work, but no emails are sent. Add SMTP_* env vars.</span>}</p>
          </AdminCard>
          <AdminCard className="text-sm">
            <h2 className="font-serif text-2xl">Payments</h2>
            <p className="mt-2 text-muted">Cash on Delivery is active. A card/wallet gateway can be added later in <code className="rounded bg-ink/5 px-1">lib/payments</code>.</p>
          </AdminCard>
        </div>
      </div>
    </>
  );
}
