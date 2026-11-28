import { execFileSync } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

// Films the public BuilDozify pages used by the docs lesson videos, as
// 30 fps clips in public/buildozify/tut (same 2.105:1 shape as the screen
// recordings):
//   doc-NN.mp4       each docs section, scrolled to and read slowly
//   import-menu.mp4  the composer's Add or import menu, opened
//   model-menu.mp4   the composer's model picker, opened
//
//   node scripts/buildozify-capture-docs.mjs
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.BUILDOZIFY_URL ?? "https://buildozify.com";
const outDir = path.join(root, "public/buildozify/tut");
const tmp = path.join(root, "out/docs-frames");
const W = 1440;
const H = 684;

export const SECTIONS = ["get-started", "app-types", "languages", "import", "workflow", "data-and-accounts", "github", "publish", "models", "credits", "course", "troubleshooting", "pricing", "contact"];

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell" });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });

const open = async (url, ready) => {
  for (let i = 0; i < 6; i++) {
    await page.goto(url, { waitUntil: "load", timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(4000);
    if ((await page.locator(ready).count()) > 0) return;
  }
  throw new Error(`could not load ${url}`);
};

/** Records `frames` frames, calling step(i) before each one, into name.mp4. */
const film = async (name, frames, step) => {
  await rm(tmp, { recursive: true, force: true });
  await mkdir(tmp, { recursive: true });
  for (let i = 0; i < frames; i++) {
    await step(i);
    await writeFile(path.join(tmp, `${String(i).padStart(4, "0")}.png`), await page.screenshot());
  }
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(tmp, "%04d.png"), "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-g", "10", path.join(outDir, `${name}.mp4`)]);
  console.log(`wrote ${name}.mp4`);
};

await mkdir(outDir, { recursive: true });

// Docs sections: start with the heading near the top, then drift down.
await open(`${base}/docs`, "h2");
await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
const only = process.argv.slice(2);
for (const [n, id] of SECTIONS.entries()) {
  const name = `doc-${String(n + 1).padStart(2, "0")}`;
  if (only.length && !only.includes(name)) continue;
  const top = await page.evaluate((id) => {
    const h = document.getElementById(`${id}-heading`);
    return h ? h.getBoundingClientRect().top + window.scrollY - 110 : 0;
  }, id);
  const travel = 260;
  await film(name, 105, async (i) => {
    const p = Math.min(1, Math.max(0, (i - 15) / 80));
    const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
    await page.evaluate((y) => window.scrollTo(0, y), top + e * travel);
  });
}

// Composer menus on the home page.
if (!only.length || only.includes("menus")) {
  await open(`${base}/`, "textarea");
  const hold = async (label, name) => {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: label }).first().click();
    await page.waitForTimeout(700);
    await film(name, 90, async () => {});
  };
  await hold(/add or import/i, "import-menu");
  await hold(/model:/i, "model-menu");
}
await browser.close();
