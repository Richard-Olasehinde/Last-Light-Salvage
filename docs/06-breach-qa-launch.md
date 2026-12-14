# Last Light: Breach — Implementation, QA and Launch

## 1. Engine Stability, Pooling & Performance Hygiene
* **Fixed Timestep:** Keep the `60 Hz` fixed-step simulation loop (`dt` accumulator with catch-up cap) so combat timing and cooldowns stay consistent across `30/60/120/144/165 Hz` displays.
* **Zero-Churn Combat Pools:**
  * Replace per-tick `.filter().slice()` array churn and unpooled particle/spark allocations with **pre-allocated/reusable object pools** for projectiles, hit-sparks, casings, and explosions so `4 GB RAM` Chromebooks and mobile browsers stay smooth during heavy firefights.
  * Avoid unnecessary full-canvas/renderer teardown on routine UI transitions where reusing or cleanly managing layers is safer.
  * Keep bundle size compact (`~1–3 MB` target, far below CrazyGames' `20 MB` mobile/desktop homepage benchmark and `50 MB` / `1,500`-file limits).

## 2. Save Safety & CrazyGames SDK v3 Lifecycle
* **SDK Integration:** Initialize CrazyGames SDK v3 (`crazygames-sdk-v3.js`) with proper timeout/error fallback so local/QA/offline builds run cleanly.
* **Lifecycle Events:** Fire `gameplayStart()` when active combat is live and `gameplayStop()` when entering Pause, Armory, Results, hidden tab, or ad states. Hook `game.settings` / mute changes cleanly.
* **Save & Deduplication:** Persist progression, upgrades, unlocks, and records via CrazyGames SDK v3 Data (with local storage fallback). Use unique transaction/receipt IDs so duplicate callbacks, double taps, or page refreshes never double-grant scrap/components or corrupt saves.

## 3. Smart Ad Monetization (Maximize Revenue Without Hurting Retention)
* **Build Flavors:** `local`, `qa`, `crazygames-basic`, and `crazygames-full`.
  * In `crazygames-basic`: **0 ad requests** and **0 ad buttons/CTAs**.
  * In `crazygames-full`: Maximize **revenue per 1,000 plays** responsibly without hurting Day 1 retention:
    1. **Post-Mission `2× Scrap & Salvage` Rewarded Ad:** Shown on the Mission/Run Results screen **after** base scrap and components are already saved. Players can claim `Watch Ad · 2× Salvage` or immediately click `Continue` (same size, clear label, zero penalty if skipped or unavailable).
    2. **Once-Per-Run `Field Repair / Revive` Rewarded Ad:** Offered on defeat to restore `50%` HP and resume the current operation/wave once (max 1 per run), with `Retry / Armory` always immediately accessible.
    3. **District/Operation Transition Midgame Ad:** Triggered only at clean progression boundaries (such as advancing to the next operation/district or exiting results) while honoring CrazyGames cooldowns, active-play spacing, and session caps—never mid-combat, never on first launch, and never paired with a rewarded prompt on the same boundary.
    4. **Audio & Error Safety:** Always mute game audio on `adStarted`, restore prior user/platform mute state on `adFinished`/`adError`, ignore stale/duplicate callbacks, and never lose base loot if an ad fails, is skipped, or hits an ad blocker.

## 4. Pre-Submission QA Gate
* Add `body { user-select: none; -webkit-user-select: none; }` to `styles.css`.
* Remove `"COMING SOON"` dead-end cards on reachable progression slots and remove QA/engineering diagnostic clutter from production Settings.
* Confirm `Escape` is NOT bound, `Ctrl+W`/`Cmd+W` is untouched, zero custom fullscreen buttons exist, and zero external `<a href>` links exist.
* Verify desktop viewports (`821×462`, `907×510`, `1280×720`, `1920×1080`) and mobile/tablet touch controls + orientation/resize handling from a fresh save.