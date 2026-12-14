# CrazyGames Launch Sheet — Last Light: Breach

Single source of truth for the portal submission. Every value here is
copy-paste ready. Built from `docs/03 - Implementation QA and Launch.md` and
`docs/06-breach-qa-launch.md`.

**Build under review:** `basic-8c8aa3f-20261214` → `release/last-light-breach-basic.zip`
(ads OFF, static SDK v3 tag, drag-and-drop root `release/last-light-breach-basic-upload/`).
The Full flavor (`full-8c8aa3f-20261214`) is staged but **not uploaded** — it is
rebuilt with `VITE_ADS_ENABLED=true` only after the no-ads review passes.

---

## 1. Slot map

| Portal slot | File |
| --- | --- |
| Game files (ZIP) | `release/last-light-breach-basic.zip` (3.57 MB, drag-and-drop root: `release/last-light-breach-basic-upload/`) |
| Cover / thumbnail 16:9 (1920×1080) | `release/store-media/breach-cover-16x9-1920x1080.jpg` |
| Cover / thumbnail 2:3 (800×1200) | `release/store-media/breach-cover-2x3-800x1200.jpg` |
| Cover / thumbnail 1:1 (800×800) | `release/store-media/breach-cover-1x1-800x800.jpg` |
| Preview video 16:9 (1920×1080, 17.2 s) | `release/store-media/breach-preview-16x9-1920x1080.mp4` |
| Preview video 2:3 (1080×1620, 17.1 s) | `release/store-media/breach-preview-2x3-1080x1620.mp4` |
| Gallery screenshot 01 — firefight | `release/store-media/screenshots/01-foundry-firefight.png` |
| Gallery screenshot 02 — EMP hit | `release/store-media/screenshots/02-emp-blast.png` |
| Gallery screenshot 03 — home base | `release/store-media/screenshots/03-home-base.png` |
| Gallery screenshot 04 — workshop | `release/store-media/screenshots/04-armory-workshop.png` |
| Textless masters (re-crops, localisation) | `release/store-media/clean/` |
| Provenance + SHA-256 | `release/BUILD-PROVENANCE-basic.md`, `release/BUILD-PROVENANCE-full.md` |

Both videos: silent H.264, yuv420p, 25 fps, faststart, inside the required
15–20 s window, opening on the static cover then live gameplay (docs/03 §media).

## 2. Identity

| Field | Value |
| --- | --- |
| Title | `Last Light: Breach` |
| Category | Shooter (secondary: Action) |
| Tags | `top-down`, `twin-stick`, `shooter`, `sci-fi`, `singleplayer`, `html5`, `roguelite-lite`, `tower-defense-lite` — trim to the portal's limit, keep the first four |
| Player mode | Single player |
| Orientation | Landscape required (portrait shows the rotate card; run auto-pauses) |
| Input | Keyboard + mouse, and touch (twin-stick) |

## 3. Descriptions

**Short (≤ 250 chars):**

> Aim, dash, and gun through five shuttered city districts. Disable the
> machines, bank the salvage, extract before the dark takes the block —
> every shot is yours.

**Long:**

> The grid went dark five districts ago. You pilot the Wren breach frame
> through Foundry Yard, Canal Rows, Signal Stack, Ash Verge, and Crown
> Terminal — fifteen hand-tuned operations of top-down twin-stick combat
> against machines that never sleep.
>
> This is a manual-aim shooter: you line up every shot, dash through
> telegraphed sweeps, and gadget your way out of crowds with EMP, frag, and
> barrier charges. Disable all machines in a district, then hold E at the
> gate to extract with the scrap you banked. Spend it in the Workshop on
> three rigs, five weapons, and loadout presets — or chase district trust to
> unlock the next block.
>
> Clear the campaign once to unlock endless District Survival: waves keep
> coming, supply windows let you bank, records are earned never bought.
> Progress saves locally, runs resume from checkpoints, and nothing ever
> blocks the screen with a forced ad. Built for keyboard/mouse and native
> twin-stick touch.

## 4. Controls

**Desktop**

| Action | Input |
| --- | --- |
| Move | `W` `A` `S` `D` |
| Aim | Mouse |
| Fire | Left click (hold) |
| Dash | `Space` |
| Gadget (EMP / frag / barrier) | `Q` (or `F`) |
| Extract / interact | `E` (hold 3 s at the gate) |
| Pause | `P` (or the Pause button) |

**Touch (twin-stick)**

| Action | Input |
| --- | --- |
| Move | Left virtual stick |
| Aim + auto-fire | Right virtual stick |
| Dash / Gadget / Interact | On-screen action buttons (70×62 px minimum targets) |
| Pause | Top-bar Pause button |
| Left-handed mode | Settings → *Left-handed controls* mirrors the sticks |

## 5. Portal toggles

| Toggle | Value | Note |
| --- | --- | --- |
| Data Module | **Yes** | `sdk.data.init()` runs before the first save read; save key `last-light-breach:save:v2` |
| SDK audio mute callbacks | **Yes** | Mute reasons honoured: `player`, `platform`, `ad`, `visibility` |
| Orientation / landscape lock | **Yes** | Portrait shows the rotate card and pauses the run |
| Ads (Basic upload) | **OFF** | `VITE_ADS_ENABLED=false`; footer reads `BASIC / NO ADS` |
| Ads (Full, post-approval) | ON, midgame only | Rewarded revive once per run, capped midgame breaks, skip always available |
| Session / gameplay start-stop | Yes | `gameplayStart/Stop` bracket every run; 30-min inactivity session marker |
| Local storage fallback | Yes | `LocalStore` for local/qa; `MemoryStore` quarantine path if storage is blocked |

## 6. Release notes (v1.0 — “Take the city back”)

- 15 campaign operations across 5 hand-painted districts (LB01–LB15).
- Manual-aim twin-stick combat: dash i-frames, EMP / frag / barrier gadgets,
  telegraphed machine sweeps, nearest-enemy aim assist (optional).
- District Survival endgame with waves, supply-window banking, and records.
- Workshop: 3 rigs, 5 weapons, modules, loadout presets, scrap economy.
- First-visit guided tour, checkpoint resume, pause-anywhere, local saves.
- Keyboard/mouse + native twin-stick touch, left-handed mode, reduced
  motion/effects options, master/music/sound mute.
- No forced ads, no data sold, trust earned through play.

## 7. Hosted-preview QA checklist (run before Submit)

- [ ] Cold load on the hosted preview: no console errors, title renders
      `Last Light: Breach`, cover art loads (48/48 manifest, provenance
      `flow-batch2`, releaseStatus `approved`).
- [ ] First input gesture unlocks audio (no autoplay warning).
- [ ] Fresh profile auto-starts LB01 with the guided tour; dismissing all
      cards persists across reload.
- [ ] Full loop: move → aim → fire → dash → EMP → disable 6/6 → hold E →
      `EXTRACTION PAID` receipt; scrap banks; workshop purchase works.
- [ ] Pause (`P`) → Resume keeps the run; tab backgrounding pauses and
      checkpoints; closing the tab mid-run resumes from the checkpoint.
- [ ] Portrait device: rotate card appears, run pauses, landscape resumes.
- [ ] Touch twin-stick: both sticks track, action buttons hit ≥ 70×62 px,
      left-handed mode mirrors.
- [ ] Settings toggles persist (aim assist, reduced motion/effects, mutes,
      left-handed).
- [ ] Basic build: zero ad requests in DevTools network; footer reads
      `BASIC / NO ADS`; no `crazygames` script beyond the static v3 tag.
- [ ] SDK mute: toggling platform mute silences music+SFX within one frame;
      unmute restores.
- [ ] Smoke suite green: `npm test` → unit 40/40, browser 4/4 (incl.
      viewport/rotate + twin-stick pointer tests).
- [ ] Device pass: one Windows Chrome, one macOS Safari, one Android
      Chrome, one iOS Safari (QR from the hosted preview).
- [ ] `release/BUILD-PROVENANCE-basic.md` SHA-256 matches the uploaded ZIP.

## 8. Out of scope for this submission

- Full (ads-ON) flavor upload — staged, rebuild after review approval.
- Portal-side work: upload, category/tag confirmation, real-device QR QA,
  Submit — owned by the publisher account.
