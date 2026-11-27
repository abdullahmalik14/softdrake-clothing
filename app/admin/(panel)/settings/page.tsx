import { getSettings } from "@/lib/settings";
import { site } from "@/lib/config";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/forms";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await getSettings();
  const smtp = Boolean(process.env.SMTP_HOST);
  return (
    <>
      <PageHeader title="Settings" description="Store rules you can change any time." />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card><SettingsForm settings={settings} /></Card>
        <div className="space-y-6">
          <Card className="text-sm">
            <h2 className="font-medium">Brand (site.config.json)</h2>
            <p className="mt-2 text-muted">Brand name, logo text, contact details, social links, currency and colours live in <code className="rounded bg-ink/5 px-1">site.config.json</code> at the project root. Edit that one file and redeploy to rename the store.</p>
            <dl className="mt-4 space-y-1">
              <div className="flex justify-between"><dt className="text-muted">Brand</dt><dd>{site.brand.name}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Currency</dt><dd>{site.commerce.currency} ({site.commerce.currencySymbol})</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Contact</dt><dd>{site.contact.email}</dd></div>
            </dl>
          </Card>
          <Card className="text-sm">
            <h2 className="font-medium">Email</h2>
            <p className="mt-2">{smtp ? <span className="text-emerald-700">SMTP is configured — order emails are sent.</span> : <span className="text-amber-700">SMTP is not configured — orders still work, but no emails are sent. Add SMTP_* env vars.</span>}</p>
          </Card>
          <Card className="text-sm">
            <h2 className="font-medium">Payments</h2>
            <p className="mt-2 text-muted">Cash on Delivery is active. A card/wallet gateway can be added later in <code className="rounded bg-ink/5 px-1">lib/payments</code>.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
