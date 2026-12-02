import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { site, formatPrice } from "@/lib/config";
import { STATUS_HINT, STATUS_LABEL, type OrderStatusValue } from "@/lib/order-status";
import { getSettings } from "@/lib/settings";

type MailOrder = {
  number: string;
  accessKey: string;
  name: string;
  email: string | null;
  phone: string;
  address: string;
  city: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  status: OrderStatusValue;
  courier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  customerNote?: string;
  items: { name: string; size: string; colorName: string; price: number; quantity: number }[];
};

let transporter: Transporter | null | undefined;

function getTransport() {
  if (transporter !== undefined) return transporter;
  const host = process.env.SMTP_HOST;
  if (!host) {
    transporter = null;
    return null;
  }
  const port = Number(process.env.SMTP_PORT || 587);
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

async function send(to: string, subject: string, html: string) {
  const t = getTransport();
  if (!t) {
    console.info(`[mail] SMTP not configured — skipped "${subject}" to ${to}`);
    return { sent: false as const, reason: "smtp-not-configured" };
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html });
    return { sent: true as const };
  } catch (err) {
    console.error("[mail] send failed", err);
    return { sent: false as const, reason: "send-failed" };
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function shell(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:${site.theme.paper};font-family:Helvetica,Arial,sans-serif;color:${site.theme.ink}">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <div style="letter-spacing:.3em;font-weight:700;font-size:14px">${esc(site.brand.logoText)} <span style="color:${site.theme.accent}">${esc(site.brand.logoSubText)}</span></div>
    <h1 style="font-family:Helvetica,Arial,sans-serif;font-weight:400;font-size:28px;margin:28px 0 12px">${esc(title)}</h1>
    ${body}
    <p style="margin-top:32px;font-size:12px;color:${site.theme.muted}">${esc(site.brand.name)} · ${esc(site.contact.phone)} · ${esc(site.contact.email)}</p>
  </div></body></html>`;
}

function itemsTable(o: MailOrder) {
  const rows = o.items
    .map(
      (i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #e3ded3">${esc(i.name)}<br><span style="color:${site.theme.muted};font-size:12px">${esc(i.size)} · ${esc(i.colorName)} × ${i.quantity}</span></td><td style="padding:8px 0;border-bottom:1px solid #e3ded3;text-align:right">${formatPrice(i.price * i.quantity)}</td></tr>`,
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
  <tr><td style="padding:6px 0">Subtotal</td><td style="text-align:right">${formatPrice(o.subtotal)}</td></tr>
  <tr><td style="padding:6px 0">Shipping</td><td style="text-align:right">${o.shippingFee ? formatPrice(o.shippingFee) : "Free"}</td></tr>
  <tr><td style="padding:6px 0;font-weight:700">Total (Cash on Delivery)</td><td style="text-align:right;font-weight:700">${formatPrice(o.total)}</td></tr></table>`;
}

export async function sendNewOrderEmails(o: MailOrder) {
  const settings = await getSettings();
  const adminTo = settings.notifyEmail || process.env.ADMIN_NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
  const tasks: Promise<unknown>[] = [];
  if (adminTo) {
    tasks.push(
      send(
        adminTo,
        `New order ${o.number} — ${formatPrice(o.total)} (COD)`,
        shell(
          `New order ${o.number}`,
          `<p>${esc(o.name)} · ${esc(o.phone)}${o.email ? " · " + esc(o.email) : ""}<br>${esc(o.address)}, ${esc(o.city)}</p>
          ${o.customerNote ? `<p><b>Note:</b> ${esc(o.customerNote)}</p>` : ""}
          ${itemsTable(o)}
          <p><a href="${siteUrl()}/admin/orders" style="color:${site.theme.accent}">Open in admin →</a></p>`,
        ),
      ),
    );
  }
  if (o.email) {
    tasks.push(
      send(
        o.email,
        `Your ${site.brand.name} order ${o.number} is placed`,
        shell(
          `Thank you, ${o.name.split(" ")[0]}.`,
          `<p>We received order <b>${o.number}</b>. Our team will call you on ${esc(o.phone)} to confirm. You pay in cash when it arrives.</p>
          ${itemsTable(o)}
          <p><a href="${siteUrl()}/order/${o.number}?k=${o.accessKey}" style="color:${site.theme.accent}">View your order →</a></p>`,
        ),
      ),
    );
  }
  await Promise.allSettled(tasks);
}

export async function sendStatusEmail(o: MailOrder) {
  if (!o.email) return;
  const shipping =
    o.courier || o.trackingNumber
      ? `<p>Courier: <b>${esc(o.courier || "-")}</b><br>Tracking number: <b>${esc(o.trackingNumber || "-")}</b>${o.trackingUrl ? `<br><a href="${esc(o.trackingUrl)}">Track with courier →</a>` : ""}</p>`
      : "";
  await send(
    o.email,
    `Order ${o.number}: ${STATUS_LABEL[o.status]}`,
    shell(
      STATUS_LABEL[o.status],
      `<p>${STATUS_HINT[o.status]}</p>${shipping}
      <p><a href="${siteUrl()}/order/${o.number}?k=${o.accessKey}" style="color:${site.theme.accent}">See order status →</a></p>`,
    ),
  );
}
