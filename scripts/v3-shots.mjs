// Screenshots for the butter-cream / forest-green theme and the scroll line-up hero.
// Usage: BASE_URL=http://localhost:3100 ADMIN_EMAIL=... ADMIN_PASSWORD=... OUT=./v3 node scripts/v3-shots.mjs
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = process.env.OUT || "./v3-shots";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const log = (...a) => console.log("•", ...a);

async function heroState(page) {
  return page.evaluate(() => {
    const cards = [...document.querySelectorAll('[data-testid="lineup-card"]')].map((c) => {
      const cs = getComputedStyle(c);
      const r = c.getBoundingClientRect();
      return { cx: Math.round(r.left + r.width / 2), filter: cs.filter, opacity: Number(cs.opacity).toFixed(2) };
    });
    return {
      counter: document.querySelector('[data-testid="lineup-counter"]')?.textContent,
      word: document.querySelector('[data-testid="lineup-watermark"]')?.textContent,
      open: document.querySelector('[data-testid="lineup-open"]')?.getAttribute("href"),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      cards,
    };
  });
}
async function scrollHero(page, frac) {
  await page.evaluate((f) => {
    const el = document.querySelector('[data-testid="lineup-hero"]');
    const hh = window.innerWidth >= 1024 ? 72 : 64;
    const top = el.getBoundingClientRect().top + window.scrollY - hh;
    window.scrollTo({ top: top + f * (el.offsetHeight - (window.innerHeight - hh)), behavior: "instant" });
  }, frac);
  await page.waitForTimeout(1300);
}

for (const [w, h, prefix] of [[1440, 900, "desk"], [375, 812, "mob"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${w} ${e.message}`));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  if (prefix === "desk") {
    log("hero start", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/01-hero-start.png` });
    await scrollHero(page, 0.6);
    log("hero mid", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/02-hero-mid-scroll.png` });
    await scrollHero(page, 1);
    log("hero end", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/03-hero-end.png` });
    // prev / next buttons
    await page.click('[data-testid="lineup-prev"]');
    await page.waitForTimeout(1600);
    log("after prev", (await heroState(page)).counter);
    await scrollHero(page, 0);
    await page.click('[data-testid="lineup-next"]');
    await page.waitForTimeout(1600);
    log("after next", (await heroState(page)).counter);
    // below-hero sections
    const top = await page.evaluate(() => { const el = document.querySelector('[data-testid="lineup-hero"]'); return el.getBoundingClientRect().top + window.scrollY + el.offsetHeight; });
    const total = await page.evaluate(() => document.body.scrollHeight);
    for (let y = top; y < total; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(110); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    const buf = await page.screenshot({ fullPage: true });
    fs.writeFileSync(`${OUT}/04-home-full.png`, buf);
    await page.evaluate((v) => window.scrollTo(0, v), top - 60);
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/04-home-sections.png` });
    await page.evaluate((v) => window.scrollTo(0, v), top + 1100);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/04b-home-rail.png` });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.hover('[data-testid="mega-trigger"]');
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/04c-mega-menu.png` });
    await page.mouse.move(700, 850);

    await page.goto(BASE + "/shop", { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await page.locator('[data-testid="product-card"]').nth(1).hover();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${OUT}/05-shop.png` });
    await page.locator('[data-testid="product-card"]').first().click();
    await page.waitForURL(/\/product\//);
    await page.waitForTimeout(1800);
    await page.screenshot({ path: `${OUT}/06-product.png` });
    await page.locator('button[data-testid^="size-"]:not([disabled])').first().click();
    await page.locator('[data-testid="add-to-cart"]').click();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/06b-cart-drawer.png` });
    await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${OUT}/06c-checkout.png` });

    await page.goto(BASE + "/admin/login", { waitUntil: "networkidle" });
    await page.fill("#email", process.env.ADMIN_EMAIL);
    await page.fill("#password", process.env.ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="admin-stats"]', { timeout: 15000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/07-admin.png` });
  } else {
    log("mobile start", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/08-mobile-hero.png` });
    await scrollHero(page, 0.4);
    log("mobile mid", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/08b-mobile-hero-mid.png` });
    await page.click('[data-testid="lineup-next"]');
    await page.waitForTimeout(1600);
    log("mobile after next", (await heroState(page)).counter);
    await page.click('[data-testid="mobile-menu-button"]');
    await page.waitForTimeout(1100);
    await page.screenshot({ path: `${OUT}/09-mobile-menu.png` });
  }
  await ctx.close();
}
await browser.close();
console.log("PAGE_ERRORS=" + JSON.stringify(errors));
