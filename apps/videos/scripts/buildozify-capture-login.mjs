import { mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

// Films the BuilDozify sign-in screen for the tutorial: an email and a
// password typed in, then the Sign in button pressed (nothing is submitted).
// Frames are screenshots at 30 fps, joined with ffmpeg into
// public/buildozify/tut/login.mp4, at the same 2.105:1 shape as the screen
// recordings so it drops into the same cut.
//
//   node scripts/buildozify-capture-login.mjs
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.BUILDOZIFY_URL ?? "https://buildozify.com";
const frames = path.join(root, "out/login-frames");
const out = path.join(root, "public/buildozify/tut/login.mp4");
const EMAIL = "amaka@amakasbakery.com";

await rm(frames, { recursive: true, force: true });
await mkdir(frames, { recursive: true });
await mkdir(path.dirname(out), { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell" });
const page = await browser.newPage({ viewport: { width: 1440, height: 684 }, deviceScaleFactor: 2 });
// The site can answer slowly; try a few times until the form is there.
for (let i = 0; i < 6; i++) {
  await page.goto(`${base}/login`, { waitUntil: "load", timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(4000);
  if ((await page.locator("input").count()) > 0) break;
}
// Headless Chrome can't load the bot check; show the form as a person sees it.
await page.evaluate(() => {
  const bot = /bot check couldn't load/i;
  const hits = [...document.querySelectorAll("p, div, span")].filter((el) => bot.test(el.textContent ?? ""));
  for (const el of hits) {
    if (![...el.children].some((c) => bot.test(c.textContent ?? ""))) el.style.visibility = "hidden";
  }
  for (const i of document.querySelectorAll("input, button")) i.removeAttribute("disabled");
  for (const b of document.querySelectorAll("button")) {
    if (/checking you're human/i.test(b.textContent ?? "")) {
      b.textContent = "Sign in";
      b.style.opacity = "1";
      b.style.background = "#051FE5";
      b.style.color = "#fff";
    }
  }
});

let n = 0;
const shot = async (times = 1) => {
  const buf = await page.screenshot();
  for (let i = 0; i < times; i++) {
    await import("node:fs/promises").then((fs) => fs.writeFile(path.join(frames, `${String(n++).padStart(4, "0")}.png`), buf));
  }
};

await shot(24);
const email = page.getByPlaceholder(/example\.com/).first();
await email.click();
await shot(6);
for (const ch of EMAIL) {
  await page.keyboard.type(ch);
  await shot(2);
}
await shot(10);
await page.getByPlaceholder(/enter your password/i).first().click({ force: true });
await shot(6);
for (let i = 0; i < 10; i++) {
  await page.keyboard.type("x");
  await shot(2);
}
await shot(12);
// Press the Sign in button (styled only: nothing is submitted).
const press = (s) =>
  page.evaluate((s) => {
    for (const b of document.querySelectorAll("button")) {
      if (/sign in|checking you're human/i.test(b.textContent ?? "") && b.offsetHeight > 30) {
        b.textContent = "Sign in";
        b.style.background = "#051FE5";
        b.style.color = "#fff";
        b.style.opacity = "1";
        b.style.transform = s;
      }
    }
  }, s);
await press("scale(0.97)");
await shot(5);
await press("");
await shot(24);
await browser.close();

execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(frames, "%04d.png"), "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-g", "10", out]);
console.log(`wrote ${out} (${n} frames)`);
