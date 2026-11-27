import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

// Captures BuilDozify's dark theme for BuildozifyPremium, at 3x so the film's
// macro shots stay crisp:
//   public/buildozify/dark/hero.png        the whole home viewport
//   public/buildozify/dark/tab-web.png     the composer, Web app selected
//   public/buildozify/dark/tab-mobile.png  the same, a moment after Mobile app is clicked
//   public/buildozify/dark/type/NN.png     Mobile app selected, the prompt typed two characters per still
//
//   node scripts/buildozify-capture-dark.mjs
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/buildozify/dark");
const base = process.env.BUILDOZIFY_URL ?? "https://buildozify.com";

export const PROMPT = "A school management app with attendance, fees and parent logins";
/** The composer and the template chips under it, in CSS pixels. */
const CLIP = { x: 370, y: 290, width: 700, height: 370 };

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
);
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3, colorScheme: "dark", reducedMotion: "reduce" });
await ctx.route(/posthog|google-analytics|googletagmanager|doubleclick/, (r) => r.abort());
const page = await ctx.newPage();
await page.goto(base, { waitUntil: "domcontentloaded" });
await page.waitForLoadState("networkidle").catch(() => {});
await page.waitForTimeout(3000);
await mkdir(path.join(out, "type"), { recursive: true });
await page.mouse.move(0, 0);
await page.screenshot({ path: path.join(out, "hero.png") });
await page.screenshot({ path: path.join(out, "tab-web.png"), clip: CLIP });
await page.getByText("Mobile app", { exact: true }).first().click();
await page.waitForTimeout(800);
await page.mouse.move(0, 0);
await page.screenshot({ path: path.join(out, "tab-mobile.png"), clip: CLIP });
const box = page.locator("textarea").first();
await box.focus();
await page.mouse.move(0, 0);
let n = 0;
const shot = () => page.screenshot({ path: path.join(out, "type", `${String(n++).padStart(2, "0")}.png`), clip: CLIP });
await shot();
for (let i = 2; i < PROMPT.length + 2; i += 2) {
  await box.fill(PROMPT.slice(0, i));
  await page.waitForTimeout(50);
  await shot();
}
console.log("stills", n);
await browser.close();
