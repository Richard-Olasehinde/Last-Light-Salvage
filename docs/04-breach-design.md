# Last Light: Breach — Game Design and Campaign

**Release Scope:** Complete single-player 2D top-down direct-shooting and tactical warfare game ready at launch (replacing slow battery-towing friction with fast gunplay, cover/flanking tactics, and zero "Coming Soon" dead-end cards).

## 1. Core Fantasy, Camera, and Immediate Start
* **Genre:** Single-player landscape 2D top-down direct-shooting and tactical warfare action game set across the five industrial city districts.
* **Camera:** Top-down 2D Canvas camera following the player breach rig with smooth velocity look-ahead (`≤12%` viewport width) and clear readability of enemy telegraphs, cover lanes, and tactical objectives.
* **First-Frame / 0–1 Click Rule:**
  * Fresh first-run profile launches directly into **Operation `LB01` (Foundry Breach)** with live movement, aiming, and shooting immediately (or at most 1 click on a clear **Deploy / Start** action with zero multi-page text walls).
  * No dead-end `"COMING SOON"` mission cards on reachable slots—every listed operation and mode in the launch build is playable.

## 2. Direct Shooting & Tactical Warfare Loop
* **Move (`WASD` or `ArrowKeys`, or Left Touch Stick):** Responsive top-down movement with crisp acceleration, braking, and obstacle collision.
* **Aim & Shoot (`Mouse Aim + Left Click` to fire; optional `Auto-Aim` toggle in HUD/Settings; Right Touch Stick or Auto-Assist on touch):**
  * Direct shooting replaces passive-only auto-fire as the primary skill hook, with optional assist so players of any skill level can hit moving targets and weak points cleanly.
* **Tactical Dash (`Space` or Dash button):** Short high-speed dash with brief damage reduction and obstacle/lane evasion on a clear cooldown (`~2.0–2.4 s`).
* **Tactical Ability / Gadget (`Q` or `F` or Gadget button):** Deployable/active tactical edge—such as **EMP Pulse** (stuns/disrupts nearby machines), **Barrier/Shield Burst**, or **Frag/Shock Charge**—on a clear cooldown.
* **Interact / Breach / Objective (`E` or Interact button):** Trigger security gates, hack/overload terminals, collect caches, or complete extraction zones cleanly without sluggish cargo-towing drag.
* **Tactical Map & Enemy Design:**
  * Levels feature **cover blocks** (to block ranged fire/telegraphed lanes), **flanking paths** (tight breach alleys vs. wide flanking routes), and **readable enemy telegraphs** (clear wind-up lines/cones/pulses before charges, sniper/rivet shots, or heavy slams).
  * Enemies drop **Scrap** and **Components** directly when destroyed for immediate, rewarding progression.

## 3. Controls, Accessibility, and Safety Rules
* **Do Not Hijack:** Never bind `Escape` (leave for browser fullscreen exit) or `Ctrl+W`/`Cmd+W`. Never add a custom in-game fullscreen button. Never include external `<a href>`, store, social, or cross-promo links inside the game.
* **Touch & Viewport:** Support desktop (`821×462` up to `1920×1080`) and mobile/tablet touch viewports cleanly. Clear active input holds on `pointercancel`, `lostpointercapture`, `blur`, and `visibilitychange`. `body { user-select: none; -webkit-user-select: none; }` is mandatory in CSS.
* **Settings & Accessibility:** Include **Master Mute**, **Music Mute**, **SFX Mute**, **Aim Mode (Manual / Assist)**, and **Reduced Motion**. Do **not** ship raw engineering/QA diagnostic text in the production Settings menu.

## 4. Complete Launch Content (5 Districts, Operations, Survival & Armory)
* **5 Districts (`Foundry Yard`, `Canal Works`, `Signal Ward`, `Ash Depot`, `Central Crown`)** with playable operations (`LB01`–`LB15`, 3 operations per district including a district boss/warden encounter at the end of each district—every card playable, zero `"COMING SOON"` blocks).
* **District Survival / Wave Mode:** Escalating tactical waves with periodic supply/repair windows and extraction/bank options.
* **Armory / Workshop Upgrades (100% Earnable by Playing):**
  * **Rigs / Frames:** Distinct chassis balancing speed, armor HP, dash, and gadget capacity.
  * **Primary Weapons:** **Rapid Riveter / Rifle**, **Breach Shotgun**, **Rail / Bolt Marksman**, **Arc / Chain Gun**, and **Heavy Cannon**.
  * **Tactical Gadgets & Modules:** Unlock and upgrade gadgets and passive combat modules (fire rate, reload/cooldown, armor plating, scrap magnet/salvage).
* **3 Loadout Presets** and **Local Best Records**.