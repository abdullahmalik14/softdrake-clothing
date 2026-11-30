// End-to-end smoke test: browse → cart → COD checkout → admin → status → tracking.
// Usage: BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... OUT=./shots node scripts/e2e-smoke.mjs
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = process.env.OUT || "./e2e-shots";
fs.mkdirSync(OUT, { recursive: true });
const log = (...a) => console.log("•", ...a);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
const shot = (name, full = false) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });

// Home + hanger rail
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(1800);
await shot("01-home");
const garments = page.locator('[data-testid="hanger-rail"] [data-garment]');
log("rail garments:", await garments.count());
const railItem = garments.nth(2);
await railItem.hover();
await page.waitForTimeout(1500);
log("hovered garment turned to front:", (await railItem.getAttribute("data-front")) === "true", "| label:", await railItem.getAttribute("aria-label"));
log("view-product link:", await page.locator('[data-testid="rail-view-product"]').innerText().catch(() => "none"));
await shot("02-home-rail-hover");
await shot("03-home-full", true);
// click → detail view → product link
await railItem.click();
await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
await page.waitForTimeout(900);
await shot("02b-home-rail-detail");
await page.locator('[data-testid="rail-detail-link"]').click();
await page.waitForURL(/\/product\//, { timeout: 10000, waitUntil: "commit" });
log("detail link opened:", new URL(page.url()).pathname);
await page.goto(BASE + "/", { waitUntil: "networkidle" });
log("home ok");

// Collections (old /shop URLs redirect here, query string kept)
await page.goto(BASE + "/shop?category=knitwear", { waitUntil: "networkidle" });
const redirected = new URL(page.url());
if (redirected.pathname !== "/collections" || redirected.searchParams.get("category") !== "knitwear") throw new Error("/shop did not redirect to /collections: " + page.url());
log("/shop redirect ->", redirected.pathname + redirected.search);
await page.goto(BASE + "/collections", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await shot("04-collections");
const allCount = await page.locator('[data-testid="product-card"]').count();
log("collections cards:", allCount);

// New in: only the newest pieces
await page.goto(BASE + "/new-in", { waitUntil: "networkidle" });
const newCount = await page.locator('[data-testid="new-in-grid"] [data-testid="product-card"]').count();
if (!newCount || newCount > 8 || newCount >= allCount) throw new Error("new-in should list only the newest pieces, got " + newCount);
log("new-in cards:", newCount);

// Lookbook: every look links to real products
await page.goto(BASE + "/lookbook", { waitUntil: "networkidle" });
const looks = await page.locator('[data-testid="look"]').count();
const lookPieces = await page.locator('[data-testid="look-piece"]').count();
if (!looks || !lookPieces) throw new Error("lookbook empty");
log("lookbook looks:", looks, "pieces:", lookPieces);

// The house (old /about redirects)
await page.goto(BASE + "/about", { waitUntil: "networkidle" });
if (new URL(page.url()).pathname !== "/the-house") throw new Error("/about did not redirect");
await page.locator('[data-testid="house-cta"]').waitFor();
log("the-house ok");

// Nav: no "Shop" link, pages are distinct
await page.goto(BASE + "/collections", { waitUntil: "networkidle" });
const navLinks = await page.locator('nav[aria-label="Main"] a, nav[aria-label="Main"] button').allInnerTexts();
if (navLinks.some((t) => t.trim() === "Shop")) throw new Error("nav still has Shop");
log("nav:", navLinks.join(" | "));
await page.goto(BASE + "/collections?category=hoodies", { waitUntil: "networkidle" });
const hoodies = await page.locator('[data-testid="product-card"]').count();
log("hoodies filter cards:", hoodies);

// Product
await page.locator('[data-testid="product-card"]').first().click();
await page.waitForURL(/\/product\//);
await page.waitForTimeout(800);
const sizeBtn = page.locator('button[data-testid^="size-"]:not([disabled])').first();
const sizeLabel = await sizeBtn.innerText();
await sizeBtn.click();
await page.locator('[data-testid="add-to-cart"]').click();
await page.waitForTimeout(900);
await shot("05-product-added-drawer");
await page.keyboard.press("Escape");
const productUrl = page.url();
log("added", productUrl, "size", sizeLabel);

// Second product to cart
await page.goto(BASE + "/collections?category=jackets", { waitUntil: "networkidle" });
await page.locator('[data-testid="product-card"]').first().click();
await page.waitForURL(/\/product\//);
await page.locator('button[data-testid^="size-"]:not([disabled])').first().click();
await page.locator('[data-testid="add-to-cart"]').click();
await page.waitForTimeout(600);
await page.goto(productUrl, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await shot("06-product");

// Cart (persisted across navigation)
await page.goto(BASE + "/cart", { waitUntil: "networkidle" });
await page.waitForTimeout(600);
const lines = await page.locator('[data-testid="cart-line"]').count();
log("cart lines:", lines);
await shot("07-cart");

// Checkout
await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
await page.fill("#name", "Test Customer");
await page.fill("#phone", "0300 1234567");
await page.fill("#email", "customer@example.com");
await page.fill("#address", "House 12, Street 4, DHA Phase 6");
await page.fill("#city", "Karachi");
await page.waitForTimeout(400);
await shot("08-checkout", true);
await page.locator('[data-testid="place-order"]').click();
await page.waitForURL(/\/order\//, { timeout: 20000 });
await page.waitForTimeout(800);
const orderNumber = decodeURIComponent(new URL(page.url()).pathname.split("/").pop());
log("order placed:", orderNumber);
await shot("09-order-confirmation", true);
const cartAfter = await page.evaluate(() => localStorage.getItem("softdrake-cart"));
log("cart after order:", cartAfter);

// Admin login
await page.goto(BASE + "/admin", { waitUntil: "networkidle" });
log("admin redirect:", page.url());
await page.fill("#email", process.env.ADMIN_EMAIL);
await page.fill("#password", "wrong-password");
await page.click('button[type="submit"]');
await page.waitForSelector("text=Wrong email or password.");
log("wrong password rejected");
await page.fill("#password", process.env.ADMIN_PASSWORD);
await page.click('button[type="submit"]');
await page.waitForSelector('[data-testid="admin-stats"]', { timeout: 15000 });
await page.waitForTimeout(1500);
await shot("10-admin-dashboard", true);
const cookies = await ctx.cookies();
const sess = cookies.find((c) => c.name === "sdc_admin");
log("session cookie httpOnly:", sess?.httpOnly, "sameSite:", sess?.sameSite, "secure:", sess?.secure);

// Admin orders
await page.goto(BASE + "/admin/orders", { waitUntil: "networkidle" });
const inAdmin = await page.locator(`text=${orderNumber}`).count();
log("order visible in admin list:", inAdmin > 0);
await shot("11-admin-orders");
await page.locator(`a:has-text("${orderNumber}")`).first().click();
await page.waitForURL(/\/admin\/orders\//);
await page.waitForTimeout(600);

// try dispatch without courier → should be rejected
await page.selectOption("#status", "SHIPPED");
await page.click('[data-testid="order-save"]');
await page.waitForSelector("text=Add the courier name", { timeout: 10000 });
log("dispatch without courier rejected");
await page.fill("#courier", "TCS");
await page.fill("#trackingNumber", "TCS-778899001");
await page.fill("#eventNote", "Handed to TCS Karachi hub");
await page.click('[data-testid="order-save"]');
await page.waitForSelector("text=Status changed to shipped", { timeout: 10000 });
await page.waitForTimeout(800);
await page.reload({ waitUntil: "networkidle" });
await shot("12-admin-order-detail", true);
log("status → SHIPPED saved");

// Tracking page (new context = customer, signed out)
const cust = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const cp = await cust.newPage();
await cp.goto(BASE + "/track", { waitUntil: "networkidle" });
await cp.fill("#order", orderNumber);
await cp.fill("#contact", "wrong@example.com");
await cp.click('[data-testid="track-submit"]');
await cp.waitForSelector("text=We could not find an order");
log("tracking with wrong contact rejected");
await cp.fill("#contact", "03001234567");
await cp.click('[data-testid="track-submit"]');
await cp.waitForSelector('[data-testid="status-timeline"]');
const current = await cp.locator("[data-current]").innerText();
const hasTracking = await cp.locator("text=TCS-778899001").count();
log("tracking current step:", current, "| tracking number shown:", hasTracking > 0);
await cp.screenshot({ path: `${OUT}/13-track-order.png`, fullPage: true });
await cp.goto(BASE + "/admin/orders");
log("signed-out /admin/orders lands on:", cp.url());
// confirmation page without key must 404
const r = await cp.goto(`${BASE}/order/${orderNumber}`);
log("order page without key status:", r.status());

// Mobile home
const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mp = await mob.newPage();
await mp.goto(BASE + "/", { waitUntil: "networkidle" });
await mp.waitForTimeout(1500);
await mp.locator('[data-testid="hanger-rail"]').scrollIntoViewIfNeeded();
await mp.evaluate(() => window.scrollBy(0, -60));
await mp.waitForTimeout(600);
await mp.screenshot({ path: `${OUT}/14-mobile-home.png` });
console.log("• mobile rail mode:", await mp.locator('[data-slot="clothing-rail-hero"]').getAttribute("data-mode"));
await mp.locator('[data-testid="hanger-rail"] [data-garment][data-front]').first().tap().catch(() => {});
await mp.waitForTimeout(1000);
console.log("• mobile tap opened detail:", (await mp.locator('[role="dialog"]').count()) > 0);
await mp.screenshot({ path: `${OUT}/14b-mobile-rail-detail.png` });
await mp.goto(BASE + "/product/heavyweight-pullover-hoodie", { waitUntil: "networkidle" });
await mp.waitForTimeout(800);
await mp.screenshot({ path: `${OUT}/15-mobile-product.png`, fullPage: true });

console.log("ORDER_NUMBER=" + orderNumber);
console.log("PAGE_ERRORS=" + JSON.stringify(errors.slice(0, 10)));
await browser.close();
