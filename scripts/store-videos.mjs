#!/usr/bin/env node
/**
 * Renders both silent CrazyGames preview videos (16:9 and 2:3) from live
 * gameplay, plus the four gallery screenshots — all in-engine, no mockups.
 *
 *   npm run store:videos
 *
 * Pipeline: local build → vite preview → Playwright recordVideo runs
 * (cover-framed opening + combat beats) → H.264 MP4, yuv420p, faststart,
 * zero audio. The portrait cut is cropped from a taller recording with the
 * window tracking the rig's on-screen position (scripts/crop-portrait.py).
 * Per docs/03 the opening frame is the static cover, then real gameplay.
 */
import { spawn, execFileSync } from "node:child_process";
import { mkdir, rm, writeFile, readdir, stat, readFile, symlink } from "node:fs/promises";
import { appendFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import sparticuz from "@sparticuz/chromium";

const require = createRequire(import.meta.url);
const FFMPEG = require("@ffmpeg-installer/ffmpeg").path;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4177;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const OUT = path.join(ROOT, "release", "store-media");
const SHOTS = path.join(OUT, "screenshots");
const TMP = path.join(ROOT, "release", ".video-tmp");
const COVER_16x9 = path.join(OUT, "breach-cover-16x9-1920x1080.jpg");
const COVER_2x3 = path.join(OUT, "breach-cover-2x3-800x1200.jpg");

// Chromium recipe proven by tests/browser/smoke.spec.ts / package-smoke.
process.env.LD_LIBRARY_PATH ??= "/tmp/al2023/lib";
process.env.FONTCONFIG_PATH ??= "/tmp/fonts";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Local-flavor chrome that would never exist in the shipped CrazyGames build
// (footer, engineering panel note, PLAYABLE tag) is hidden from the footage.
const VIDEO_CSS =
  ".footer{display:none!important}" +
  ".panel-block.engineering{display:none!important}" +
  ".mission-card .tag{display:none!important}";

function log(msg) {
  const line = `[${new Date().toISOString().slice(11, 19)}] ${msg}`;
  console.log(line);
  try {
    appendFileSync(path.join(ROOT, "release", ".video-progress.log"), line + "\n");
  } catch {}
}

/** Bounded GET — plain fetch() can hang for minutes on a wedged socket. */
async function ping(url, timeoutMs = 2000) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok;
  } catch {
    return false;
  }
}

function run(cmd, args, opts = {}) {
  execFileSync(cmd, args, { stdio: "inherit", cwd: ROOT, ...opts });
}

async function canvasData(page, key) {
  return page.evaluate(
    ([k]) => document.querySelector("canvas")?.dataset[k] ?? "",
    [key],
  );
}

async function dismissGuides(page) {
  for (let i = 0; i < 8; i++) {
    const got = page.getByRole("button", { name: "Got it", exact: true });
    if ((await got.count()) > 0 && (await got.first().isVisible())) {
      await got.first().click({ timeout: 800 }).catch(() => {});
      await sleep(200);
      continue;
    }
    const hint = page.locator('[aria-label="Dismiss tutorial hint"]');
    if ((await hint.count()) > 0 && (await hint.first().isVisible())) {
      await hint.first().click({ timeout: 800 }).catch(() => {});
      await sleep(160);
      continue;
    }
    break;
  }
}

/** One combat micro-step: aim at the first live enemy, fire, close/keep range,
 *  EMP when close, dash occasionally — mirrors the smoke driver's feel. */
async function combatStep(page, st, box) {
  const enemyX = await canvasData(page, "enemySX");
  if (!enemyX) return { active: false, emp: false };
  const enemyY = Number(await canvasData(page, "enemySY"));
  const rigX = Number(await canvasData(page, "rigX"));
  const rigY = Number(await canvasData(page, "rigY"));
  const ex = Number(await canvasData(page, "enemyX"));
  const ey = Number(await canvasData(page, "enemyY"));
  await page.mouse.move(box.x + Number(enemyX), box.y + enemyY);
  await page.mouse.down();
  await sleep(70);
  await page.mouse.up();
  const dist = Math.hypot(ex - rigX, ey - rigY);
  const keys = [];
  if (dist > 6.2) keys.push(rigX > ex ? "d" : "a");
  else if (dist < 4.5) keys.push(rigX > ex ? "a" : "d");
  st.tick += 1;
  let emp = false;
  if (dist < 5.5 && st.tick % 5 === 0) {
    keys.push("q");
    emp = true;
  }
  if (st.tick % 7 === 0) keys.push(" ");
  for (const k of keys) await page.keyboard.down(k);
  await sleep(170);
  for (const k of [...keys].reverse()) await page.keyboard.up(k);
  return { active: true, emp };
}

/** No enemy on screen: drive toward the breach gate for an exit beat. */
async function routeWest(page) {
  const rigX = Number(await canvasData(page, "rigX"));
  const rigY = Number(await canvasData(page, "rigY"));
  let keys = [];
  if (rigY > 424) keys = ["w"];
  else if (rigX > 1430) keys = ["a", "w"];
  else if (rigY > 412) keys = ["a", "w"];
  else keys = ["a"];
  for (const k of keys) await page.keyboard.down(k);
  await sleep(420);
  for (const k of [...keys].reverse()) await page.keyboard.up(k);
}

async function launchBrowser() {
  const args = sparticuz.args
    .filter((a) => a !== "--single-process")
    .concat("--no-sandbox", "--disable-gpu", "--mute-audio", "--hide-scrollbars");
  return chromium.launch({
    executablePath: await sparticuz.executablePath(),
    args,
    headless: true,
  });
}

/**
 * Record one gameplay run. Returns video dir + rig track + canvas box.
 * Beats: dismiss guides → approach/fight → EMP + dash cadence → route to gate
 * when the pack is clear. Runs ~16.5s (cap 18.3s) so the final cut with the
 * 0.8s cover opening lands inside the required 15–20s window.
 */
async function recordRun(browser, { width, height, label, shots = false }) {
  const dir = path.join(TMP, label);
  await mkdir(dir, { recursive: true });
  const ctxT0 = Date.now(); // recording starts here — the hard video-length clock
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
    recordVideo: { dir, size: { width, height } },
  });
  // Seed a save with every first-visit guide pre-dismissed so the preview
  // footage is pure gameplay from frame one (same keys the client writes).
  const seed = await readFile(path.join(ROOT, "scripts", "video-seed.json"), "utf8");
  await context.addInitScript(
    (s) => {
      try {
        localStorage.setItem("local:last-light-breach:save:v2", s);
      } catch {}
    },
    seed,
  );
  const track = [];
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  log(`${label}: page created, navigating`);
  await page.goto(ORIGIN, { waitUntil: "load", timeout: 20000 });
  await page.addStyleTag({ content: VIDEO_CSS });
  // Seeded profile lands on Home (tour already dismissed) — deploy to LB01.
  const startBtn = page.locator('button[data-action="start"]');
  await startBtn.waitFor({ state: "visible", timeout: 8000 });
  await startBtn.click();
  await page.waitForSelector("canvas", { timeout: 10000 });
  const box = (await page.locator("canvas").boundingBox()) ?? {
    x: 0,
    y: 58,
    width,
    height: height - 58,
  };
  if (height > width && box.y + 1620 > height + 1) {
    throw new Error(`${label}: canvas ${box.y}+1620 exceeds viewport ${height}`);
  }
  await dismissGuides(page);

  const sampler = setInterval(() => {
    const sx = Number(page.canvasRigSX ?? 0);
    const a0 = Number(page.canvasA0);
    const a1 = Number(page.canvasA1);
    if (sx && box) {
      const entry = { t: (Date.now() - ctxT0) / 1000, x: box.x + sx };
      if (a0 && a1 && a1 > a0) {
        entry.ax0 = box.x + a0;
        entry.ax1 = box.x + a1;
      }
      track.push(entry);
    }
  }, 100);
  const poll = setInterval(() => {
    page
      .evaluate(() => {
        const c = document.querySelector("canvas");
        return c
          ? `${c.dataset.rigSX ?? ""}|${c.dataset.arenaX0 ?? ""}|${c.dataset.arenaX1 ?? ""}`
          : "||";
      })
      .then((v) => {
        const [rx, a0, a1] = v.split("|");
        page.canvasRigSX = rx;
        page.canvasA0 = a0;
        page.canvasA1 = a1;
      })
      .catch(() => {});
  }, 100);

  const st = { tick: 0 };
  const ctxElapsed = () => (Date.now() - ctxT0) / 1000;
  // Video budget: cover opener adds 0.8s, so gameplay must end ~16.3s into
  // the recording to land the final cut inside 15–20s.
  const TARGET = 16.3;
  const CAP = 17.4;
  let shot01 = false;
  let shot02 = false;
  let lastLog = 0;
  while (ctxElapsed() < CAP) {
    const phase = await canvasData(page, "phase");
    if (phase === "receiptPending" || phase === "results") break;
    const step = await combatStep(page, st, box);
    const kills = Number((await canvasData(page, "kills")) ?? "0");
    if (ctxElapsed() - lastLog >= 4) {
      lastLog = ctxElapsed();
      log(`${label}: t=${ctxElapsed().toFixed(1)}s phase=${phase} kills=${kills} tick=${st.tick}`);
    }
    if (shots && !shot01 && (kills >= 1 || ctxElapsed() > 11)) {
      shot01 = true;
      await page
        .screenshot({ path: path.join(SHOTS, "01-foundry-firefight.png"), timeout: 6000 })
        .catch((e) => log(`shot01 failed: ${e.message}`));
    }
    if (shots && !shot02 && step.active && ctxElapsed() > 5) {
      const gadget = await page
        .locator("#gadget-value")
        .textContent()
        .catch(() => "");
      if (gadget?.includes("READY")) {
        // Close to point-blank so the blast actually lands (hit numbers, no
        // "nothing in range" toast) before firing the EMP for the still.
        let dist = 99;
        for (let i = 0; i < 10 && dist > 4.3; i++) {
          const rx = Number(await canvasData(page, "rigX"));
          const ry = Number(await canvasData(page, "rigY"));
          const ex = Number(await canvasData(page, "enemyX"));
          const ey = Number(await canvasData(page, "enemyY"));
          if (!ex && !ey) break;
          dist = Math.hypot(ex - rx, ey - ry);
          if (dist <= 4.3) break;
          const keys = [];
          if (Math.abs(ex - rx) > 1.2) keys.push(ex > rx ? "d" : "a");
          if (Math.abs(ey - ry) > 1.2) keys.push(ey > ry ? "s" : "w");
          for (const k of keys) await page.keyboard.down(k);
          await sleep(150);
          for (const k of [...keys].reverse()) await page.keyboard.up(k);
        }
        if (dist > 0 && dist <= 4.4) {
          shot02 = true;
          await page.keyboard.press("q");
          await sleep(140);
          await page
            .screenshot({ path: path.join(SHOTS, "02-emp-blast.png"), timeout: 6000 })
            .catch((e) => log(`shot02 failed: ${e.message}`));
        }
      }
    }
    if (!step.active) await routeWest(page);
    if (ctxElapsed() >= TARGET && (shot01 || !shots)) break;
    await sleep(50);
  }
  clearInterval(sampler);
  clearInterval(poll);
  const lastBox = (await page.locator("canvas").boundingBox().catch(() => box)) ?? box;
  log(`${label}: run done (${ctxElapsed().toFixed(1)}s), closing context`);
  let closeTimer;
  await Promise.race([
    context.close().finally(() => clearTimeout(closeTimer)), // stops the recording
    new Promise((resolve) => {
      closeTimer = setTimeout(() => {
        log(`${label}: context.close timed out — killing browser`);
        browser.close().catch(() => {}).finally(resolve);
      }, 20000);
    }),
  ]);
  clearTimeout(closeTimer);
  const files = (await readdir(dir)).filter((f) => f.endsWith(".webm"));
  if (!files.length) throw new Error(`${label}: no video recorded`);
  log(`${label}: webm ${files[0]}`);
  return {
    webm: path.join(dir, files[0]),
    track: track.length ? track : [{ t: 0, x: width / 2 }],
    box: lastBox,
    fps: 25,
  };
}

function ffmpeg(args) {
  run(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", ...args]);
}

async function encodeLandscape({ webm, out }) {
  ffmpeg([
    "-loop", "1", "-framerate", "25", "-t", "0.8", "-i", COVER_16x9,
    "-i", webm,
    "-filter_complex",
    "[0:v]scale=1920:1080,setsar=1,format=yuv420p[bg];" +
      "[1:v]scale=1920:1080,setsar=1,format=yuv420p[g];" +
      "[bg][g]concat=n=2:v=1:a=0[v]",
    "-map", "[v]",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    "-r", "25", "-an", out,
  ]);
}

async function encodePortrait({ webm, out, track, canvasTop, canvasLeft, canvasWidth }) {
  const frames = path.join(TMP, "frames");
  const cropped = path.join(TMP, "cropped");
  await rm(frames, { recursive: true, force: true });
  await rm(cropped, { recursive: true, force: true });
  await mkdir(frames, { recursive: true });
  const trackFile = path.join(TMP, "track.json");
  await writeFile(trackFile, JSON.stringify([...track, { fps: 25 }]));
  ffmpeg(["-i", webm, "-vf", "fps=25", "-q:v", "2", path.join(frames, "%05d.jpg")]);
  run("python3", [
    path.join(ROOT, "scripts", "crop-portrait.py"),
    frames,
    cropped,
    trackFile,
    String(Math.round(canvasTop)),
    "2880",
    String(Math.round(canvasLeft ?? 0)),
    String(Math.round(canvasWidth ?? 2880)),
  ]);
  ffmpeg([
    "-loop", "1", "-framerate", "25", "-t", "0.8", "-i", COVER_2x3,
    "-framerate", "25", "-i", path.join(cropped, "%05d.jpg"),
    "-filter_complex",
    "[0:v]scale=1080:1620,setsar=1,format=yuv420p[bg];" +
      "[1:v]scale=1080:1620,setsar=1,format=yuv420p[g];" +
      "[bg][g]concat=n=2:v=1:a=0[v]",
    "-map", "[v]",
    "-c:v", "libx264", "-preset", "slow", "-crf", "18",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    "-r", "25", "-an", out,
  ]);
}

/** Measure the canvas top offset (topbar height) so the portrait recording
 *  viewport can be sized to exactly top + 1620 before recording starts —
 *  recordVideo.size must equal the viewport or frames get scaled. */
async function measureCanvasTop(browser) {
  const ctx = await browser.newContext({
    viewport: { width: 2880, height: 1710 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const p = await ctx.newPage();
  await p.goto(ORIGIN, { waitUntil: "load" });
  await p.addStyleTag({ content: ".footer{display:none!important}" });
  await p.waitForSelector("canvas");
  const b = await p.locator("canvas").boundingBox();
  await ctx.close();
  return Math.round(b?.y ?? 58);
}

async function metaShots(browser) {
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const seed = await readFile(path.join(ROOT, "scripts", "video-seed.json"), "utf8");
  await context.addInitScript(
    (s) => {
      try {
        localStorage.setItem("local:last-light-breach:save:v2", s);
      } catch {}
    },
    seed,
  );
  const page = await context.newPage();
  await page.goto(ORIGIN, { waitUntil: "load" });
  await page.addStyleTag({ content: VIDEO_CSS });
  const home = page.getByRole("heading", { name: "LAST LIGHT" });
  await home.waitFor({ state: "visible", timeout: 8000 });
  await dismissGuides(page);
  await sleep(700);
  await page.screenshot({ path: path.join(SHOTS, "03-home-base.png"), timeout: 8000 });
  const workshop = page.getByRole("button", { name: /^Workshop$/i });
  if ((await workshop.count()) > 0) {
    await workshop.first().click({ timeout: 3000 }).catch(() => {});
    await page
      .getByRole("heading", { name: /workshop/i })
      .first()
      .waitFor({ state: "visible", timeout: 6000 })
      .catch(() => {});
    await dismissGuides(page);
    await sleep(500);
    await page.screenshot({ path: path.join(SHOTS, "04-armory-workshop.png"), timeout: 8000 });
  }
  await context.close();
}

async function durationOf(file) {
  try {
    const err = execFileSync(FFMPEG, ["-hide_banner", "-i", file], {
      stdio: ["ignore", "ignore", "pipe"],
    }).toString();
    return err;
  } catch (e) {
    const text = `${e.stderr ?? ""}`;
    const m = text.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
    return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : 0;
  }
}

/** Playwright's recordVideo shells out to its own ffmpeg build, which the
 *  sandbox egress cannot download — symlink the npm-bundled ffmpeg in its
 *  place (same CLI, libvpx VP8/VP9 + image2pipe confirmed present). */
async function ensurePlaywrightFfmpeg() {
  const browsers = JSON.parse(
    await readFile(path.join(ROOT, "node_modules/playwright-core/browsers.json"), "utf8"),
  );
  const rev = browsers.browsers.find((b) => b.name === "ffmpeg")?.revision;
  if (!rev) return;
  const dir = path.join(os.homedir(), ".cache", "ms-playwright", `ffmpeg-${rev}`);
  const exe = path.join(dir, "ffmpeg-linux");
  try {
    await stat(exe);
    return;
  } catch {}
  await mkdir(dir, { recursive: true });
  await symlink(FFMPEG, exe);
  log(`symlinked playwright ffmpeg -> ${FFMPEG}`);
}

async function main() {
  await ensurePlaywrightFfmpeg();
  log("store:videos — local build …");
  run("npm", ["run", "build"]);
  log("build done");
  await mkdir(SHOTS, { recursive: true });
  await rm(TMP, { recursive: true, force: true });
  await mkdir(TMP, { recursive: true });

  // Clean up any preview orphaned by a previous run (port would fail strictPort).
  try {
    execFileSync("pkill", ["-f", "vite preview --port " + PORT]);
  } catch {}
  await sleep(300);
  const preview = spawn(
    "npx",
    ["vite", "preview", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"],
    { cwd: ROOT, stdio: "ignore", detached: true },
  );
  const stopPreview = () => {
    try {
      process.kill(-preview.pid, "SIGKILL");
    } catch {
      try {
        preview.kill("SIGKILL");
      } catch {}
    }
  };
  try {
    let ready = false;
    for (let i = 0; i < 60 && !ready; i++) {
      ready = await ping(ORIGIN);
      if (!ready) await sleep(250);
    }
    if (!ready) throw new Error("vite preview did not come up");
    log("preview ready");

    const browser = await launchBrowser();
    browser.on("disconnected", () => log("browser disconnected"));
    try {
      log("recording landscape 16:9 run …");
      const land = await recordRun(browser, {
        width: 1920,
        height: 1080,
        label: "landscape",
        shots: true,
      });
      await encodeLandscape({
        webm: land.webm,
        out: path.join(OUT, "breach-preview-16x9-1920x1080.mp4"),
      });

      log("recording portrait 2:3 run …");
      const top = await measureCanvasTop(browser);
      const port = await recordRun(browser, {
        width: 2880,
        height: top + 1620,
        label: "portrait",
      });
      await encodePortrait({
        webm: port.webm,
        out: path.join(OUT, "breach-preview-2x3-1080x1620.mp4"),
        track: port.track, // entries may carry arena bounds ax0/ax1
        canvasTop: port.box?.y ?? 58,
        canvasLeft: port.box?.x ?? 0,
        canvasWidth: port.box?.width ?? 2880,
      });

      log("capturing meta screenshots …");
      await metaShots(browser);
    } finally {
      await browser.close();
    }
  } finally {
    stopPreview();
  }

  const report = [];
  for (const f of ["breach-preview-16x9-1920x1080.mp4", "breach-preview-2x3-1080x1620.mp4"]) {
    const file = path.join(OUT, f);
    const s = await stat(file);
    const dur = await durationOf(file);
    report.push({ file: f, seconds: Number(dur.toFixed(1)), mb: Number((s.size / 1048576).toFixed(2)) });
    if (dur < 14.9 || dur > 20.1) throw new Error(`${f}: duration ${dur}s outside 15–20s`);
    if (s.size > 50 * 1048576) throw new Error(`${f}: ${s.size} bytes exceeds 50 MB`);
  }
  await rm(TMP, { recursive: true, force: true });
  console.log(JSON.stringify(report, null, 2));
}

// Hard watchdog: never let a wedged browser hold the pipeline for hours.
const watchdog = setTimeout(() => {
  log("WATCHDOG: 12-minute hard stop");
  process.exit(2);
}, 12 * 60 * 1000);
watchdog.unref?.();

main()
  .then(() => {
    log("store:videos complete");
    clearTimeout(watchdog);
  })
  .catch((err) => {
    log(`FAILED: ${err?.stack ?? err}`);
    console.error(err);
    clearTimeout(watchdog);
    process.exitCode = 1;
  });
