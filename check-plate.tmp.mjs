import { chromium } from "@playwright/test";
import chromiumPkg from "@sparticuz/chromium";
const browser = await chromium.launch({
  executablePath: "/tmp/chromium",
  args: chromiumPkg.args.filter(a => a !== "--single-process"),
  env: { ...process.env, LD_LIBRARY_PATH: `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH ?? ""}`, FONTCONFIG_PATH: "/tmp/fonts" },
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const failed = [];
page.on("response", r => { if (r.url().includes("assets/ui") && !r.ok()) failed.push(r.url() + " -> " + r.status()); });
await page.goto("http://127.0.0.1:5199/");
await page.waitForSelector("#arena-canvas", { timeout: 10000 });
await page.getByRole("button", { name: "Last Light Salvage home" }).click();
await page.waitForSelector(".home");
await page.waitForTimeout(600);
const out = await page.evaluate(() => {
  const prim = document.querySelector(".home-actions .button.primary");
  const cs = getComputedStyle(prim);
  const foot = document.querySelector(".footer");
  const spans = [...(foot?.querySelectorAll("span") ?? [])].map(s => {
    const r = s.getBoundingClientRect();
    return { t: s.textContent.trim().slice(0, 60), x: Math.round(r.x), w: Math.round(r.width) };
  });
  const mission = document.querySelector(".mission-card");
  const mcs = mission ? getComputedStyle(mission) : null;
  return {
    borderImageSource: cs.borderImageSource,
    borderImageSlice: cs.borderImageSlice,
    borderImageWidth: cs.borderImageWidth,
    primaryBg: cs.backgroundImage.slice(0, 90),
    missionBg: mcs?.backgroundImage.slice(0, 90),
    footerSpans: spans,
    coachBg: getComputedStyle(document.querySelector(".home .coach")).backgroundImage.slice(0, 90),
  };
});
console.log(JSON.stringify({ ...out, failedRequests: failed }, null, 1));
await browser.close();
