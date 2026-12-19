import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const outDir = "/opt/cursor/artifacts";
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });

await page.screenshot({ path: `${outDir}/web-clip-dashboard-main.png`, fullPage: false });

await page.evaluate(() => window.scrollTo(0, 520));
await page.waitForTimeout(400);
await page.screenshot({ path: `${outDir}/web-clip-dashboard-visualizations.png`, fullPage: false });

await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(300);
const spotlight = page.locator(".spotlight");
await spotlight.screenshot({ path: `${outDir}/web-clip-spotlight-hot-clips.png` });

await browser.close();
console.log("Screenshots saved to", outDir);