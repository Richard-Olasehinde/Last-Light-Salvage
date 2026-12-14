# Last Light: Breach — Google Flow Production and Quota Reset

## 1. Workspace Cleanup & Salvage/Discard Rule (Do First)
* **Limited Workspace Storage:** Clean up unused files, stale build artifacts, and dead manifest/test entries so storage stays lean.
* **Keep What Fits, Discard What Doesn't:**
  * **Keep:** Reusable top-down industrial art/tiles/sprites/plates that match top-down tactical warfare, plus the TypeScript + Vite + Canvas2D and CrazyGames SDK v3 plumbing.
  * **Discard:** Unused towing/tether states, dead `"COMING SOON"` placeholder logic, unreferenced files, and any art/audio assets that do not fit direct tactical shooting.

## 2. Google Flow Daily Quota Reset Rule
* **Daily limits reset:** The owner's Google Flow daily generation limits **reset**. Do **not** treat hitting a daily quota as a permanent dead end, and do **not** treat unfinished silence or missing art as acceptable final polish.
* **Generate in 3 Clean Batches Across Resets:**
  * **Batch 1 (First Quota Window):** Master Top-Down Tactical Visual reference, Player Breach Rig (`LLB-V01` + directional/weapon/gadget overlays), core enemy machines (`LLB-M01`–`LLB-M04`), Foundry Yard tiles & cover (`LLB-E01`), core combat VFX (`LLB-FX01`–`LLB-FX05`), and clean UI plates/icons (`LLB-UI01`–`LLB-UI04`).
  * **Batch 2 (After Quota Reset):** Additional rigs/enemies/bosses (`LLB-V02`, `LLB-M05`–`LLB-M08`), Districts 2–5 tiles & tactical props (`LLB-E02`–`LLB-E05`), and cover/preview art (`LLB-COV01`).
  * **Batch 3 (After Quota Reset):** Combat/tactical SFX (`LLB-S01`–`LLB-S18`) and music loops (`LLB-MU1`–`LLB-MU2`) via Google Flow audio/music tools.
* If a daily cap is reached mid-batch, pause cleanly, list the exact remaining IDs for the next reset, and keep building/testing code and gameplay in the meantime.

## 3. Asset Optimization & Manifest Hygiene
* Recompress oversized background/texture assets (such as `home-backdrop.jpg` and large sprite sheets) so initial load stays fast and well under `20 MB`.
* Ensure `asset-manifest.json` accurately reflects real assets and clean production status (no leftover `"pending-google-flow"` placeholder strings in shipped builds).

## 4. Required Covers & Silent Preview Videos
* **Cover Images:** `1920×1080`, `800×1200`, and `800×800` showing active top-down tactical combat, clear silhouettes, and no baked-in promotional text.
* **Preview Videos (Silent MP4s, 15–20 s, ≤50 MB each):**
  * **Landscape (`1920×1080`)** and **Portrait (`1080×1620`)**, starting with immediate movement, aiming/shooting, dashing past a telegraphed attack, and taking down enemies within the first **2 seconds**.