import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { execSync } from "node:child_process";
import path from "node:path";

const VIDEO_DIR = "/opt/cursor/artifacts/demo-raw";
const OUT_MP4 = process.env.OUT_MP4 ?? "/opt/cursor/artifacts/web-clip-dashboard-demo.mp4";

await mkdir(VIDEO_DIR, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  colorScheme: "dark",
  recordVideo: { dir: VIDEO_DIR, size: { width: 1280, height: 720 } },
});
const page = await context.newPage();

const pause = (ms) => page.waitForTimeout(ms);

await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.addStyleTag({
  content:
    ".clip-card--spotlight { animation: none !important; } .clip-card { transition: transform 0.2s ease, box-shadow 0.2s ease !important; }",
});

// 1) Dashboard overview + hovers
await pause(800);
const cards = page.locator(".clip-grid .clip-card");
const cardCount = await cards.count();
for (let i = 0; i < Math.min(3, cardCount); i++) {
  await cards.nth(i).hover({ force: true });
  await pause(450);
}
await page.mouse.wheel(0, 120);
await pause(500);

// 2) Open same clip repeatedly (spotlight shelf — pinned / hot)
const hotCard = page.locator(".spotlight__item .clip-card").first();
await hotCard.scrollIntoViewIfNeeded();
await pause(400);
const openBtn = hotCard.locator(".clip-card__open");
for (let n = 0; n < 3; n++) {
  await openBtn.hover();
  await pause(250);
  await openBtn.click();
  await pause(700);
}

// 3) Search + scroll to visualizations
await page.locator(".search input").fill("React");
await pause(900);
await page.locator(".search input").fill("");
await pause(400);
await page.evaluate(() => window.scrollTo({ top: 640, behavior: "smooth" }));
await pause(1200);
await page.evaluate(() => window.scrollTo({ top: 900, behavior: "smooth" }));
await pause(1000);

// 4) Add-clip + import peek
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
await pause(600);
await page.getByRole("button", { name: "＋ クリップを追加" }).click();
await pause(1200);
await page.locator(".add-form button").filter({ hasText: "キャンセル" }).click();
await pause(400);
await page.getByRole("button", { name: "インポート" }).click();
await pause(1200);
await page.locator(".import-dialog button").filter({ hasText: "キャンセル" }).click();
await pause(600);

const video = page.video();
await context.close();
await browser.close();

const webmPath = await video.path();
// Trim to ~24s max, encode H.264 mobile-friendly
execSync(
  `ffmpeg -y -i "${webmPath}" -t 24 -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2" -c:v libx264 -pix_fmt yuv420p -preset medium -crf 23 -movflags +faststart "${OUT_MP4}"`,
  { stdio: "inherit" },
);

console.log("Wrote", OUT_MP4);