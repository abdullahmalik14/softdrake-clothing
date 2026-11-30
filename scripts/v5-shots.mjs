// Screenshots + overflow audit for the new page structure and wide layout.
// Usage: BASE_URL=http://localhost:3100 OUT=./v5 node scripts/v5-shots.mjs
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = process.env.OUT || "./v5-shots";
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const log = (...a) => console.log("•", ...a);

async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  // walk the page so scroll reveals and lazy images run
  const total = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < total; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(90); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

const PAGES = ["/", "/collections", "/new-in", "/lookbook", "/the-house", "/product/camel-wrap-overcoat", "/cart", "/track", "/shipping"];
const audit = {};
for (const w of [375, 768, 1280, 1440, 1920]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${w} ${e.message}`));
  for (const p of PAGES) {
    await page.goto(BASE + p, { waitUntil: "networkidle" });
    audit[`${w} ${p}`] = await overflow(page);
  }
  await ctx.close();
}
const bad = Object.entries(audit).filter(([, v]) => v > 0);
log("overflow audit:", bad.length ? JSON.stringify(bad) : "0 px on all pages at 375/768/1280/1440/1920");

const shots = [
  [1440, "/collections", "01-collections-1440", false],
  [1440, "/new-in", "02-new-in-1440", false],
  [1440, "/lookbook", "03-lookbook-1440", false],
  [1440, "/lookbook", "03b-lookbook-full-1440", true],
  [1440, "/the-house", "04-the-house-full-1440", true],
  [1920, "/collections", "05-collections-1920", false],
  [1920, "/the-house", "06-the-house-1920", false],
  [1920, "/product/camel-wrap-overcoat", "07-product-1920", false],
];
for (const [w, path, name, full] of shots) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w > 1500 ? 1080 : 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`${w} ${e.message}`));
  await open(page, path);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  await ctx.close();
}
// home below the hero at 1920 (wide sections + nav)
{
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const top = await page.evaluate(() => { const el = document.querySelector('[data-testid="lineup-hero"]'); return el.getBoundingClientRect().top + window.scrollY + el.offsetHeight; });
  await page.evaluate((v) => window.scrollTo(0, v), top + 40);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${OUT}/08-home-sections-1920.png` });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await page.hover('[data-testid="mega-trigger"]');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/09-nav-mega-1920.png` });
  await ctx.close();
}
// mobile
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`375 ${e.message}`));
  await open(page, "/collections");
  await page.screenshot({ path: `${OUT}/10-mobile-collections.png` });
  await open(page, "/new-in");
  await page.screenshot({ path: `${OUT}/11-mobile-new-in.png` });
  await open(page, "/lookbook");
  await page.evaluate(() => window.scrollTo(0, document.querySelector('[data-testid="look"]').getBoundingClientRect().top + window.scrollY - 64));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/12-mobile-lookbook.png` });
  await open(page, "/the-house");
  await page.screenshot({ path: `${OUT}/13-mobile-the-house.png` });
  await page.click('[data-testid="mobile-menu-button"]');
  await page.waitForTimeout(1100);
  await page.screenshot({ path: `${OUT}/14-mobile-menu.png` });
  await ctx.close();
}
await browser.close();
console.log("PAGE_ERRORS=" + JSON.stringify(errors));
