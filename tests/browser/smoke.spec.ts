import { test, expect, type Page } from "@playwright/test";
import { existsSync } from "node:fs";

async function capture(page: Page, name: string): Promise<void> {
  const path = `docs/evidence/milestone-01-${name}.png`;
  if (process.env.UPDATE_SCREENSHOTS === "1" || !existsSync(path))
    await page.screenshot({ path });
}

async function drive(page: Page, x: number, y: number): Promise<void> {
  let held: string[] = [];
  for (let i = 0; i < 160; i++) {
    const pos = await page.locator("#arena-canvas").evaluate((el) => ({
      x: Number((el as HTMLElement).dataset.rigX),
      y: Number((el as HTMLElement).dataset.rigY),
    }));
    const dx = x - pos.x,
      dy = y - pos.y;
    if (Math.hypot(dx, dy) < 0.35) break;
    const keys: string[] = [];
    if (Math.abs(dx) > 0.25) keys.push(dx > 0 ? "d" : "a");
    if (Math.abs(dy) > 0.25) keys.push(dy > 0 ? "s" : "w");
    for (const k of held) if (!keys.includes(k)) await page.keyboard.up(k);
    for (const k of keys) if (!held.includes(k)) await page.keyboard.down(k);
    held = keys;
    await page.waitForTimeout(80);
  }
  for (const k of held) await page.keyboard.up(k);
  await page.waitForTimeout(300);
}

async function dismissGuide(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Got it" }).click();
}

test("Fresh profile boots into LL01; guides, pause, Workshop and results carry into LL02", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  // A new player starts inside gameplay — no landing page first.
  await expect(page.locator("#arena-canvas")).toBeVisible();
  await expect(page.locator("#objective-text")).toContainText("Hook B01", {
    timeout: 12000,
  });
  // First-visit premise card says what the game is, then the HUD guide.
  await expect(page.locator("#premise-card")).toBeVisible();
  await capture(page, "tutorial");
  await dismissGuide(page);
  await expect(page.locator("#tour-card")).toBeVisible();
  await dismissGuide(page);
  await drive(page, 13, 15);
  await expect(page.locator("#hook-btn")).toBeEnabled();
  await page.keyboard.press("e");
  await expect(page.locator("#cargo-value")).toContainText("1 / 2");
  await expect(page.locator("#device-a")).toHaveText("ONLINE");
  await page.waitForTimeout(300);
  await capture(page, "active");
  await drive(page, 13, 8.5);
  await page.keyboard.press("e");
  await expect(page.locator("#cargo-value")).toContainText("2 / 2");
  await expect(page.locator("#device-b")).toHaveText("ONLINE");
  await page.waitForTimeout(400);
  await capture(page, "two-cargo");
  await page.keyboard.press("p");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).click();
  for (const [x, y] of [
    [18, 8.5],
    [18, 2.5],
    [29, 2.5],
    [29, 11.5],
    [34, 11.5],
  ])
    await drive(page, x, y);
  await expect(page.locator("#hook-btn")).toContainText("Extract");
  await page.keyboard.press("e");
  await expect(page.getByText("EXTRACTION PAID", { exact: true })).toBeVisible({
    timeout: 12000,
  });
  // First-visit results guide, then the saved receipt.
  await expect(page.locator('[data-tour="results"]')).toBeVisible();
  await dismissGuide(page);
  await capture(page, "results");
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("local:last-light-salvage:save:v1")!),
  );
  expect(saved.wallet.scrap).toBe(165);
  expect(saved.components.bearing).toBe(1);
  expect(saved.trust).toBe(2);
  expect(saved.unlocks).toContain("LL02");
  // Home appears after the first banked run, with its own first-visit guide.
  await page
    .getByRole("button", { name: "Last Light Salvage home" })
    .click();
  await expect(
    page.getByRole("heading", { name: "LAST LIGHT SALVAGE." }),
  ).toBeVisible();
  await expect(page.locator('[data-tour="home"]')).toBeVisible();
  await capture(page, "home");
  await dismissGuide(page);
  await page.getByRole("button", { name: "Workshop" }).last().click();
  await expect(
    page.getByRole("heading", { name: "Make the next run easier." }),
  ).toBeVisible();
  await expect(page.locator('[data-tour="workshop"]')).toBeVisible();
  await dismissGuide(page);
  await page.getByRole("button", { name: "Back to Home" }).click();
  await expect(
    page.getByRole("heading", { name: "LAST LIGHT SALVAGE." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Continue to The Side Gate" })
    .click();
  await expect(page.getByRole("heading", { name: "The Side Gate" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("mobile landscape controls and portrait gate are native DOM", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 800, height: 450 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173");
  // Fresh profile boots straight into the arena on landscape mobile too.
  await expect(page.locator("#arena-canvas")).toBeVisible();
  await expect(page.locator("#dash-btn")).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator("#orientation")).toBeVisible();
  await page.setViewportSize({ width: 800, height: 450 });
  await expect(page.locator("#orientation")).toBeHidden();
  await context.close();
});

test("settings trap focus and Escape restores the opener", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#arena-canvas")).toBeVisible();
  // Park the auto-started run so settings opens over Home, as a player reaches it.
  await page.keyboard.press("p");
  await page
    .getByRole("button", { name: "Park and return home" })
    .click();
  await expect(
    page.getByRole("heading", { name: "LAST LIGHT SALVAGE." }),
  ).toBeVisible();
  const settings = page.getByRole("button", { name: "Settings" });
  await settings.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const first = dialog.getByRole("checkbox", { name: /Reduced motion/ });
  const last = dialog.getByRole("button", { name: "Done" });
  await expect(first).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(last).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(settings).toBeFocused();
});
