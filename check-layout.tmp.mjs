import { chromium } from "@playwright/test";
import chromiumPkg from "@sparticuz/chromium";
const browser = await chromium.launch({
  executablePath: "/tmp/chromium",
  args: chromiumPkg.args.filter(a => a !== "--single-process"),
  env: { ...process.env, LD_LIBRARY_PATH: `/tmp/al2023/lib:${process.env.LD_LIBRARY_PATH ?? ""}`, FONTCONFIG_PATH: "/tmp/fonts" },
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto("http://127.0.0.1:5173/");
await page.waitForSelector("#arena-canvas", { timeout: 10000 });
await page.getByRole("button", { name: "Last Light Salvage home" }).click();
await page.waitForSelector(".home");
const out = await page.evaluate(() => {
  const m = document.querySelector("#main");
  const prim = document.querySelector(".home-actions .button.primary")?.getBoundingClientRect();
  const inView = prim && prim.top >= 0 && prim.bottom <= innerHeight && prim.left >= 0;
  return { scroll: m.scrollHeight > m.clientHeight, scrollH: m.scrollHeight, clientH: m.clientHeight,
    primaryInView: !!inView, primaryH: prim ? Math.round(prim.height) : null,
    navPresent: !!document.querySelector(".topbar nav"),
    pillPresent: !!document.querySelector(".build-pill"),
    leadPresent: !!document.querySelector(".lead"),
    footerEngineering: document.querySelector(".footer")?.textContent.includes("ENGINEERING") ?? false };
});
console.log(JSON.stringify(out));
await browser.close();
