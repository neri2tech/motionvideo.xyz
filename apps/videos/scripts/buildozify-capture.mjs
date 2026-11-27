import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

// Captures the live BuilDozify site for the demo films in src/buildozify/:
//   public/buildozify/type/NN.png   the home composer, one still per typed step
//   public/buildozify/apps/*.png    starter templates built with BuilDozify,
//                                  desktop (1440x810) and phone (390x844),
//                                  shot from each template's preview frame
//
//   node scripts/buildozify-capture.mjs
//   BUILDOZIFY_URL=http://localhost:3000 node scripts/buildozify-capture.mjs
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/buildozify");
const base = process.env.BUILDOZIFY_URL ?? "https://buildozify.com";

export const PROMPT = "Build a booking app for my salon with payments and SMS reminders";
const STEP = 2; // characters per still

/** Starter templates on the home page, in montage order. */
const APPS = [
  ["74b1twZA5ey", "afriwi"],
  ["Ti7rHgWF5Iw", "nexo-landing"],
  ["FCwlQeQ0Cz5", "flux-store"],
  ["EGHxNAPeCLH", "reed-chat"],
  ["wMo8o0oZ7IJ", "cobalt-journal"],
  ["lWdLZGeD2oT", "nexo-portfolio"],
  ["3irdvgFHItH", "keen-calc"],
  ["Rnt6BW2byMS", "orbit-card"],
  ["NE93Rx3JRl2", "neridevs"],
];

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
);
const block = (ctx) => ctx.route(/posthog|google-analytics|googletagmanager|doubleclick/, (r) => r.abort());

async function settle(page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(2500);
}

if (!process.argv.includes("--apps-only")) {
// 1. The composer, typed one step at a time.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "light", reducedMotion: "reduce" });
  await block(ctx);
  const page = await ctx.newPage();
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await settle(page);
  await mkdir(path.join(out, "type"), { recursive: true });
  const box = page.locator("textarea").first();
  await box.click();
  await page.mouse.move(0, 0);
  let n = 0;
  const shot = () => page.screenshot({ path: path.join(out, "type", `${String(n++).padStart(2, "0")}.png`) });
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());
  await shot();
  await box.focus();
  for (let i = STEP; i < PROMPT.length + STEP; i += STEP) {
    await box.fill(PROMPT.slice(0, i));
    await page.waitForTimeout(60);
    await shot();
  }
  const send = await page.locator("textarea").first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
  console.log("composer textarea", send, "stills", n);
  await ctx.close();
}

}

// 2. Apps built with BuilDozify.
await mkdir(path.join(out, "apps"), { recursive: true });
for (const [kind, viewport, clip, scale] of [
  ["desktop", { width: 1440, height: 900 }, { x: 0, y: 0, width: 1440, height: 810 }, 2],
  ["phone", { width: 390, height: 844 }, { x: 0, y: 0, width: 390, height: 844 }, 3],
]) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: "light", isMobile: kind === "phone", hasTouch: kind === "phone" });
  await block(ctx);
  const page = await ctx.newPage();
  for (const [id, name] of APPS) {
    // The template page wraps the app in a toolbar; open its preview frame on
    // its own so the shot is the app alone.
    await page.goto(`${base}/templates/${id}`, { waitUntil: "domcontentloaded" });
    const frame = await page.waitForSelector("iframe", { timeout: 30000 });
    await page.goto(await frame.getAttribute("src"), { waitUntil: "domcontentloaded" });
    await settle(page);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, "apps", `${name}-${kind}.png`), clip });
    console.log(kind, name);
  }
  await ctx.close();
}
await browser.close();
