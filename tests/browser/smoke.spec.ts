import { test, expect, type Page } from "@playwright/test";
import { existsSync } from "node:fs";

const SAVE_KEY = "local:last-light-breach:save:v2";

async function capture(page: Page, name: string): Promise<void> {
  const path = `docs/evidence/breach-${name}.png`;
  if (process.env.UPDATE_SCREENSHOTS === "1" || !existsSync(path))
    await page.screenshot({ path });
}

type DatasetKey =
  | "rigX"
  | "rigY"
  | "kills"
  | "enemyX"
  | "enemyY"
  | "enemySX"
  | "enemySY"
  | "hp"
  | "phase";

async function canvasData(
  page: Page,
  key: DatasetKey,
): Promise<string | null> {
  const res = await Promise.race([
    page
      .locator("#arena-canvas")
      .evaluate((el, k) => (el as HTMLElement).dataset[k] ?? null, key),
    new Promise<string>((r) => setTimeout(() => r("WATCHDOG"), 4000)),
  ]);
  if (res !== "WATCHDOG") return res;
  const dump = await page
    .evaluate(() => ({
      screen: document.querySelector<HTMLElement>("[data-screen]")?.dataset.screen ?? null,
      canvasCount: document.querySelectorAll("#arena-canvas").length,
      dialogs: [...document.querySelectorAll('[role="dialog"]')].map(
        (d) => d.id || (d.textContent ?? "").slice(0, 60),
      ),
      hidden: document.hidden,
      visibility: document.visibilityState,
      url: location.href,
      body: (document.body.innerText ?? "").slice(0, 400),
    }))
    .catch((e) => "eval fail " + e.message);
  // The arena can detach mid-read when a defeat swaps the screen — that is
  // the retry path's job, not a deadlock.
  if (typeof dump === "object" && dump && dump.canvasCount === 0) return "";
  throw new Error(`canvasData(${key}) stuck: ${JSON.stringify(dump)}`);
}

async function drive(page: Page, x: number, y: number): Promise<void> {
  let held: string[] = [],
    stuck = 0,
    lastX = NaN,
    lastY = NaN;
  for (let i = 0; i < 200; i++) {
    const px = Number(await canvasData(page, "rigX"));
    const py = Number(await canvasData(page, "rigY"));
    const dx = x - px,
      dy = y - py;
    if (Math.hypot(dx, dy) < 0.4) break;
    if (Math.abs(px - lastX) < 0.02 && Math.abs(py - lastY) < 0.02) {
      if (++stuck > 25) break;
    } else stuck = 0;
    lastX = px;
    lastY = py;
    const keys: string[] = [];
    if (Math.abs(dx) > 0.25) keys.push(dx > 0 ? "d" : "a");
    if (Math.abs(dy) > 0.25) keys.push(dy > 0 ? "s" : "w");
    for (const k of held) if (!keys.includes(k)) await page.keyboard.up(k);
    for (const k of keys) if (!held.includes(k)) await page.keyboard.down(k);
    held = keys;
    await page.waitForTimeout(80);
  }
  for (const k of held) await page.keyboard.up(k);
  await page.waitForTimeout(250);
}

async function driveRoute(page: Page, points: [number, number][]): Promise<void> {
  for (const [x, y] of points) await drive(page, x, y);
}

/** Approach the live target and shoot it until `kills` are on the board.
 *  Keeps its distance, strafes between shots, dashes for i-frames, and
 *  retries from the failure screen if the rig goes down. */
async function combatUntil(page: Page, kills: number): Promise<void> {
  let retries = 0,
    strafe = 0,
    lastSig = "",
    stable = 0,
    farN = 0,
    bestDist = Infinity,
    escapes = 0,
    hp = 100;
  for (let i = 0; i < 900; i++) {
    if (!(await page.locator("#arena-canvas").count())) {
      const retry = page.getByRole("button", { name: "Retry operation" });
      if (await retry.count()) {
        if (++retries > 2) throw new Error("Rig kept going down in combat");
        await retry.click();
        await page.waitForTimeout(600);
        continue;
      }
      throw new Error("Arena disappeared outside of a defeat");
    }
    const done = Number((await canvasData(page, "kills")) ?? "0");
    if (done >= kills) return;
    if (i % 3 === 0) hp = Number((await canvasData(page, "hp")) ?? "100") || 100;
    const ex = await canvasData(page, "enemyX");
    const ey = await canvasData(page, "enemyY");
    const rigSig = await canvasData(page, "rigX");
    const sig = `${done}|${ex}|${ey}|${rigSig}`;
    if (sig === lastSig) {
      if (++stable > 160)
        throw new Error(
          `combat stall i=${i} sig=${sig} rigY=${await canvasData(page, "rigY")} phase=${await canvasData(page, "phase")} obj=${await canvasData(page, "kills")}`,
        );
    } else {
      stable = 0;
      lastSig = sig;
    }
    if (!ex || !ey) {
      await page.waitForTimeout(80);
      continue;
    }
    const px = Number(await canvasData(page, "rigX"));
    const py = Number(await canvasData(page, "rigY"));
    const dx = Number(ex) - px,
      dy = Number(ey) - py,
      dist = Math.hypot(dx, dy);
    if (dist < 5.5 && i % 5 === 0) await page.keyboard.press("q"); // EMP packs
    // Broken hull: dash out of the machine's face whenever it is ready.
    if (hp <= 65 && dist < 5.5 && i % 4 === 0)
      await page.keyboard.press(" ");
    // Wall-pin escape: while out of range the gap must keep shrinking.
    // If it stops improving, the rig is hung on geometry (it drifts along
    // walls, so exact position equality never holds) — take the authored
    // wide flank north of the partitions and resume from open ground.
    if (dist > 6.2) {
      if (dist < bestDist - 0.4) {
        bestDist = dist;
        farN = 0;
      } else if (++farN > 120) {
        if (++escapes > 6)
          throw new Error(
            `wall-pin escape failed i=${i} dist=${dist.toFixed(2)} rig=(${px.toFixed(2)},${py.toFixed(2)}) enemy=(${Number(ex).toFixed(2)},${Number(ey).toFixed(2)})`,
          );
        farN = 0;
        bestDist = Infinity;
        lastSig = "";
        stable = 0;
        await driveRoute(page, [
          [18, 2.5],
          [29, 2.5],
        ]);
        continue;
      }
    } else {
      farN = 0;
      bestDist = dist;
    }
    if (dist > 6.2 || dist < 4.5) {
      // Hold a stand-off band: close enough to shoot, far enough that
      // sweepers cannot swipe and contact damage never lands.
      const ax = dist > 6.2 ? Math.sign(dx) : -Math.sign(dx),
        ay = dist > 5.2 ? Math.sign(dy) : -Math.sign(dy);
      const keys: string[] = [];
      if (ax) keys.push(ax > 0 ? "d" : "a");
      if (ay) keys.push(ay > 0 ? "s" : "w");
      for (const k of keys) await page.keyboard.down(k);
      await page.waitForTimeout(170);
      for (const k of keys) await page.keyboard.up(k);
      await page.waitForTimeout(40);
      continue;
    }
    const sx = Number(await canvasData(page, "enemySX"));
    const sy = Number(await canvasData(page, "enemySY"));
    if (Number.isFinite(sx) && Number.isFinite(sy)) {
      const box = (await page.locator("#arena-canvas").boundingBox())!;
      await page.mouse.move(box.x + sx, box.y + sy);
      await page.mouse.down();
      await page.waitForTimeout(70);
      await page.mouse.up();
    }
    // Strafe perpendicular to the target between shots; dash occasionally.
    if (i % 5 === 4) {
      strafe++;
      const key =
        Math.abs(dx) > Math.abs(dy)
          ? strafe % 2
            ? "w"
            : "s"
          : strafe % 2
            ? "a"
            : "d";
      await page.keyboard.down(key);
      await page.waitForTimeout(260);
      await page.keyboard.up(key);
      if (strafe % 6 === 0) await page.keyboard.press(" ");
    }
    await page.waitForTimeout(50);
  }
  throw new Error("Combat did not reach the required kill count");
}

async function dismissGuide(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Got it" }).click();
}

test("Fresh profile boots into LB01; guides, combat, results and LB02 carry", async ({
  page,
}) => {
  test.setTimeout(240000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  // A new player starts inside gameplay — no landing page first.
  await expect(page.locator("#arena-canvas")).toBeVisible();
  await expect(page.locator("#objective-text")).toContainText("Disable", {
    timeout: 12000,
  });
  // First-visit premise card says what the game is, then the HUD guide.
  await expect(page.locator("#premise-card")).toBeVisible();
  await capture(page, "tutorial");
  await dismissGuide(page);
  await expect(page.locator("#tour-card")).toBeVisible();
  await dismissGuide(page);
  // Direct shooting: approach and gun down all three hostiles.
  await combatUntil(page, 1);
  await expect(page.locator("#kills-value")).toContainText("1 / 6");
  await capture(page, "active");
  await combatUntil(page, 6);
  await expect(page.locator("#objective-progress")).toContainText("GATE READY");
  // Extract through the authored breach lane, then hold E.
  const px = Number(await canvasData(page, "rigX"));
  const py = Number(await canvasData(page, "rigY"));
  if (px >= 27) await driveRoute(page, [[30.5, 11.5], [34, 11.5]]);
  else if (py < 10)
    await driveRoute(page, [
      [18, 2.5],
      [29, 2.5],
      [29, 11.5],
      [34, 11.5],
    ]);
  else
    await driveRoute(page, [
      [15, 15],
      [20, 15],
      [20, 13.2],
      [24, 13.2],
      [25, 11.4],
      [29, 11.4],
      [34, 11.5],
    ]);
  await expect(page.locator("#interact-btn")).toContainText("Extract");
  await page.keyboard.press("e");
  await expect(page.getByText("EXTRACTION PAID", { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await expect(page.locator('[data-tour="results"]')).toBeVisible();
  await dismissGuide(page);
  await capture(page, "results");
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    SAVE_KEY,
  );
  expect(saved.wallet.scrap).toBeGreaterThanOrEqual(95);
  expect(saved.components.bearing).toBeGreaterThanOrEqual(1);
  expect(saved.trust).toBeGreaterThanOrEqual(1); // flawless bonus is optional
  expect(saved.unlocks).toContain("LB02");
  // Home after the first banked run, with its own first-visit guide.
  await page
    .getByRole("button", { name: "Last Light Breach home" })
    .click();
  await expect(
    page.getByRole("heading", { name: "LAST LIGHT BREACH." }),
  ).toBeVisible();
  await expect(page.locator('[data-tour="home"]')).toBeVisible();
  await capture(page, "home");
  await dismissGuide(page);
  // Armory opens and returns.
  await page.getByRole("button", { name: "Workshop" }).last().click();
  await expect(
    page.getByRole("heading", { name: "Kit out the next breach." }),
  ).toBeVisible();
  await expect(page.locator('[data-tour="workshop"]')).toBeVisible();
  await dismissGuide(page);
  await page.getByRole("button", { name: "Back to Home" }).click();
  await expect(
    page.getByRole("heading", { name: "LAST LIGHT BREACH." }),
  ).toBeVisible();
  // Continue into the second operation, then park back home via Pause.
  await page
    .getByRole("button", { name: "Continue to Press Line" })
    .click();
  await expect(page.getByRole("heading", { name: "Press Line" })).toBeVisible();
  await page.keyboard.press("p");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).click();
  await page.keyboard.press("p");
  await page
    .getByRole("button", { name: "Park and return home" })
    .click();
  await expect(
    page.getByRole("heading", { name: "LAST LIGHT BREACH." }),
  ).toBeVisible();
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
  await expect(page.locator("#gadget-btn")).toBeVisible();
  await expect(page.locator("#interact-btn")).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator("#orientation")).toBeVisible();
  await page.setViewportSize({ width: 800, height: 450 });
  await expect(page.locator("#orientation")).toBeHidden();
  // Portrait gated the run behind the pause dialog — resume, as a player would.
  const resume = page.getByRole("button", { name: "Resume" });
  if (await resume.count()) await resume.click();
  // Twin-stick touch: left finger steers, and releasing the fire finger
  // must not cancel the movement stick.
  const canvas = page.locator("#arena-canvas");
  const touch = (type: string, id: number, fx: number, fy: number) =>
    canvas.evaluate(
      (el, a) => {
        const r = el.getBoundingClientRect();
        el.dispatchEvent(
          new PointerEvent(a.type, {
            pointerId: a.id,
            pointerType: "touch",
            isPrimary: a.id === 1,
            clientX: r.left + r.width * a.fx,
            clientY: r.top + r.height * a.fy,
            bubbles: true,
            cancelable: true,
            buttons: a.type === "pointerup" ? 0 : 1,
          }),
        );
      },
      { type, id, fx, fy },
    );
  await touch("pointerdown", 1, 0.25, 0.55);
  await expect(page.locator("#stick")).toBeVisible();
  await touch("pointermove", 1, 0.42, 0.55); // drag east: full vector
  await touch("pointerdown", 2, 0.8, 0.4); // second finger aims/fires
  await touch("pointerup", 2, 0.8, 0.4); // release fire only
  await expect(page.locator("#stick")).toBeVisible(); // stick survives
  const rigA = Number(await canvas.evaluate((el) => el.dataset.rigX));
  await page.waitForTimeout(700);
  const rigB = Number(await canvas.evaluate((el) => el.dataset.rigX));
  expect(rigB).toBeGreaterThan(rigA + 0.3); // still driving one-fingered
  await touch("pointerup", 1, 0.42, 0.55);
  await expect(page.locator("#stick")).toBeHidden();
  await context.close();
});

test("settings keeps Escape unbound for the browser and restores focus on Done", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("#arena-canvas")).toBeVisible();
  // Park the auto-started run so settings opens over Home, as a player reaches it.
  await page.keyboard.press("p");
  await page
    .getByRole("button", { name: "Park and return home" })
    .click();
  await expect(
    page.getByRole("heading", { name: "LAST LIGHT BREACH." }),
  ).toBeVisible();
  const settings = page.getByRole("button", { name: "Settings" });
  await settings.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const first = dialog.getByRole("checkbox", { name: /Aim assist/ });
  const last = dialog.getByRole("button", { name: "Done" });
  await expect(first).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(last).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  // Escape must NOT be bound anywhere (browser fullscreen exit keeps it).
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  await last.click();
  await expect(dialog).toBeHidden();
  await expect(settings).toBeFocused();
});

test("host viewport sizes fit the stage and HUD", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#arena-canvas")).toBeVisible();
  for (const [w, h] of [
    [821, 462],
    [907, 510],
    [1280, 720],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await expect(page.locator("#arena-canvas")).toBeVisible();
    await expect(page.locator("#dash-btn")).toBeVisible();
    await expect(page.locator("#gadget-btn")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${w}x${h} horizontal overflow`).toBeLessThanOrEqual(1);
    const box = (await page.locator("#arena-canvas").boundingBox())!;
    expect(box.width, `${w}x${h} canvas width`).toBeLessThanOrEqual(w);
    expect(box.height, `${w}x${h} canvas height`).toBeGreaterThan(120);
    expect(box.x, `${w}x${h} canvas left edge`).toBeGreaterThanOrEqual(-1);
  }
});
