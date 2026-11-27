// Screenshots + responsive checks (horizontal overflow, CLS) for the redesign.
// Usage: BASE_URL=http://localhost:3100 ADMIN_EMAIL=... ADMIN_PASSWORD=... OUT=./v2 node scripts/v2-shots.mjs
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = process.env.OUT || "./v2-shots";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const errors = [];

async function newPage(width, height = 900, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, ...opts });
  await ctx.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${width} ${e.message}`));
  return page;
}
async function settle(page, scroll = false) {
  await page.waitForTimeout(1500);
  if (scroll) {
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 500) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(110);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(1200);
  }
}

// 1) responsive matrix
const pages = ["/", "/shop", "/product/brass-logo-hoodie", "/cart", "/checkout", "/track"];
const report = [];
for (const w of [375, 768, 1280, 1440]) {
  const page = await newPage(w);
  for (const p of pages) {
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    await settle(page, true);
    const r = await page.evaluate(() => ({ overflow: document.documentElement.scrollWidth - window.innerWidth, cls: Number(window.__cls.toFixed(4)) }));
    report.push({ width: w, path: p, ...r });
  }
  await page.context().close();
}
console.table(report);

// 2) desktop shots
const d = await newPage(1440);
await d.goto(BASE + "/", { waitUntil: "networkidle" });
await settle(d);
await d.screenshot({ path: `${OUT}/01-desktop-home-top.png` });
await settle(d, true);
await d.screenshot({ path: `${OUT}/02-desktop-home-full.png`, fullPage: true });
await d.evaluate(() => window.scrollTo(0, 0));
await d.hover('[data-testid="mega-trigger"]');
await d.waitForSelector('[data-testid="mega-menu"]');
await d.waitForTimeout(1300);
await d.screenshot({ path: `${OUT}/03-navbar-mega-menu.png` });
await d.mouse.move(700, 800);
await d.waitForTimeout(500);
// search overlay
await d.click('button[aria-label="Search"]:visible');
await d.waitForTimeout(900);
await d.screenshot({ path: `${OUT}/03b-search-overlay.png` });
await d.keyboard.press("Escape");

await d.goto(BASE + "/shop", { waitUntil: "networkidle" });
await settle(d, true);
await d.locator('[data-testid="product-card"]').nth(1).hover();
await d.waitForTimeout(1200);
await d.screenshot({ path: `${OUT}/06-shop.png` });
await d.goto(BASE + "/product/brass-logo-hoodie", { waitUntil: "networkidle" });
await settle(d);
await d.screenshot({ path: `${OUT}/07-product.png` });
await d.locator('button[data-testid^="size-"]:not([disabled])').first().click();
await d.locator('[data-testid="add-to-cart"]').click();
await d.waitForTimeout(1200);
await d.screenshot({ path: `${OUT}/07b-cart-drawer.png` });
await d.goto(BASE + "/product/camel-wrap-overcoat", { waitUntil: "networkidle" });
await d.locator('button[data-testid^="size-"]:not([disabled])').first().click();
await d.locator('[data-testid="add-to-cart"]').click();
await d.waitForTimeout(600);
await d.goto(BASE + "/cart", { waitUntil: "networkidle" });
await settle(d);
await d.screenshot({ path: `${OUT}/08-cart.png` });
await d.goto(BASE + "/checkout", { waitUntil: "networkidle" });
await settle(d);
await d.screenshot({ path: `${OUT}/09-checkout.png`, fullPage: true });

// admin
await d.goto(BASE + "/admin/login", { waitUntil: "networkidle" });
await d.fill("#email", process.env.ADMIN_EMAIL);
await d.fill("#password", process.env.ADMIN_PASSWORD);
await d.click('button[type="submit"]');
await d.waitForSelector('[data-testid="admin-stats"]', { timeout: 15000 });
await d.waitForTimeout(1500);
await d.screenshot({ path: `${OUT}/10-admin-dashboard.png`, fullPage: true });
const cookies = await d.context().cookies();
await d.context().close();

// 3) mobile shots
const m = await newPage(375, 812, { deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await m.goto(BASE + "/", { waitUntil: "networkidle" });
await settle(m);
await m.screenshot({ path: `${OUT}/05-mobile-home.png` });
await settle(m, true);
await m.screenshot({ path: `${OUT}/05b-mobile-home-full.png`, fullPage: true });
await m.click('[data-testid="mobile-menu-button"]');
await m.waitForSelector('[data-testid="mobile-menu"]');
await m.waitForTimeout(1200);
await m.screenshot({ path: `${OUT}/04-mobile-menu-open.png` });
await m.goto(BASE + "/product/brass-logo-hoodie", { waitUntil: "networkidle" });
await settle(m);
await m.screenshot({ path: `${OUT}/07c-mobile-product.png` });
await m.context().addCookies(cookies);
await m.goto(BASE + "/admin", { waitUntil: "networkidle" });
await m.waitForSelector('[data-testid="admin-stats"]', { timeout: 15000 });
await m.waitForTimeout(1200);
await m.screenshot({ path: `${OUT}/11-admin-mobile.png` });
await m.click('button[aria-label="Open admin menu"]');
await m.waitForTimeout(800);
await m.screenshot({ path: `${OUT}/11b-admin-mobile-menu.png` });
await m.context().close();

await browser.close();
const bad = report.filter((r) => r.overflow > 0 || r.cls > 0.1);
console.log("OVERFLOW_OR_CLS_ISSUES=" + JSON.stringify(bad));
console.log("PAGE_ERRORS=" + JSON.stringify(errors));
