// Screenshots for the cut-out model hero and the rectangular "Pick your layer" cards.
// Usage: BASE_URL=http://localhost:3100 OUT=./v4 node scripts/v4-shots.mjs
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = process.env.OUT || "./v4-shots";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const log = (...a) => console.log("•", ...a);

const heroState = (page) =>
  page.evaluate(() => ({
    counter: document.querySelector('[data-testid="lineup-counter"]')?.textContent,
    name: document.querySelector('[data-testid="lineup-name"]')?.textContent,
    open: document.querySelector('[data-testid="lineup-open"]')?.getAttribute("href"),
    watermark: Boolean(document.querySelector('[data-testid="lineup-watermark"]')),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    models: [...document.querySelectorAll('[data-testid="lineup-card"]')].map((c) => {
      const cs = getComputedStyle(c);
      const r = c.getBoundingClientRect();
      const img = c.querySelector("img");
      return { cx: Math.round(r.left + r.width / 2), h: Math.round(r.height), filter: cs.filter, opacity: Number(cs.opacity).toFixed(2), loaded: img?.complete && img.naturalWidth > 0 };
    }),
    arches: [...document.querySelectorAll("*")].filter((el) => /rounded-t-full|rounded-b-full/.test(el.getAttribute("class") || "")).length,
  }));
async function scrollHero(page, frac) {
  await page.evaluate((f) => {
    const el = document.querySelector('[data-testid="lineup-hero"]');
    const hh = window.innerWidth >= 1024 ? 72 : 64;
    const top = el.getBoundingClientRect().top + window.scrollY - hh;
    window.scrollTo({ top: top + f * (el.offsetHeight - (window.innerHeight - hh)), behavior: "instant" });
  }, frac);
  await page.waitForTimeout(1400);
}

for (const [w, h, prefix] of [[1440, 900, "desk"], [375, 812, "mob"]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${w} ${e.message}`));
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  if (prefix === "desk") {
    log("hero start", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/01-hero-start.png` });
    await scrollHero(page, 0.6);
    log("hero mid", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/02-hero-mid-scroll.png` });
    await scrollHero(page, 1);
    log("hero end", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/02b-hero-end.png` });
    await page.click('[data-testid="lineup-prev"]');
    await page.waitForTimeout(1600);
    log("after prev", (await heroState(page)).counter);
    const cats = page.locator('[data-testid="home-categories"]');
    await cats.scrollIntoViewIfNeeded();
    await page.evaluate(() => { const el = document.querySelector('[data-testid="home-categories"]'); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 120); });
    await page.waitForTimeout(1800);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${OUT}/03-pick-your-layer.png` });
    const card = page.locator('[data-testid="category-card-media"]').first();
    await card.hover();
    await page.waitForTimeout(900);
    const op = await page.locator('[data-testid="category-hover-image"]').first().evaluate((el) => getComputedStyle(el).opacity);
    log("hover image opacity", op, "hover imgs", await page.locator('[data-testid="category-hover-image"]').count());
    await page.screenshot({ path: `${OUT}/04-pick-your-layer-hover.png` });
  } else {
    log("mobile start", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/05-mobile-hero.png` });
    await scrollHero(page, 0.4);
    log("mobile mid", JSON.stringify(await heroState(page)));
    await page.screenshot({ path: `${OUT}/05b-mobile-hero-mid.png` });
    await page.click('[data-testid="lineup-next"]');
    await page.waitForTimeout(1600);
    log("mobile after next", (await heroState(page)).counter);
  }
  await ctx.close();
}
await browser.close();
console.log("PAGE_ERRORS=" + JSON.stringify(errors));
