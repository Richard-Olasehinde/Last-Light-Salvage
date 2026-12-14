# Status after the Breach pivot

> **Implemented for LB01–LB15** in `src/platform/ads.ts`, `src/client/game.ts` and `tests/unit/ads.test.ts` (flavour `crazygames-basic` = zero ad requests and zero ad CTAs; `crazygames-full` = baseline rewarded only when `VITE_ADS_ENABLED=true`, with targeted and midgame default-off). LL-era IDs and amounts below are historical — current per-operation values come from `src/content/operations.ts`. Evidence status: mocked-callback unit tests pass; actual CrazyGames QA callbacks, consent, blocker/no-fill, portal previews and owner approval remain pending.

# Advertising policy implemented in milestone 01

## Build gates

- `local` and `qa`: no live ad requests by default; mocked callback tests only.
- `crazygames-basic`: no ad requests, reward controls, or empty ad placeholders.
- `crazygames-full`: baseline rewarded is the only placement when `VITE_ADS_ENABLED=true` is explicitly approved. `VITE_TARGETED_WORKSHOP_REWARD=false` and `VITE_MIDGAME_TEST=false` are separate default-off flags. Flags are build-time only; no public query parameter or DevTools switch enables them.

## Baseline Workshop salvage bonus

Eligible only after a saved first-clear Campaign extraction from LL02 onward, at least 240 active Campaign seconds in the current play, with host eligibility and no all-gear-owned state. Reward is `min(180, floor(0.45 × listedBaseScrap))` plus one extra unit of the exact listed common component. LL02 is +49 scrap / 1 Relay; LL15 is +139 scrap / 1 Coolant. The base receipt is settled first. A normal matching replay earns at least the equivalent without ads.

At most two distinct cards per session, at least 600 active gameplay seconds between visible offers, and a 30-minute inactivity session boundary. A visible card counts once including Skip or unfilled. The request and grant use `reward:workshopSalvage:<extractReceiptId>`; duplicate callbacks and save retries cannot duplicate the bundle.

## Targeted Workshop order — default off

Only when a pinned, unlocked recipe is short exactly one matching common component and the positive scrap gap is no larger than the baseline bonus. The exact gap and one component are frozen. LL15 example: 330 scrap and 1 Coolant toward Foam Lance gives +120 scrap / 1 Coolant. Buying remains a separate action.

## Midgame — default off

Earliest eligible boundary is first-clear **LL05 Stamp Press** at **720 active Campaign seconds**, tutorial complete. The extraction, optional cargo, scrap, Trust and Canal Works unlock are banked before the debrief. The only request point is **Continue to Canal Works** from that visible saved result. If LL05 misses the gate, evaluate LL10, LL15 or LL20; LL25 is excluded. A result that showed a rewarded offer, including Skip or unfilled, cannot reserve or request midgame.

Both cohorts reserve the eligible boundary and suppress reward there; only treatment requests `midgame`. At most one attempt per play, and at least 300 active seconds after a video ad start. A pre-start error/no-fill continues the exact action silently; once started, wait for finish/error or verified host recovery. No midgame in extraction, combat, failed runs, retries, Workshop navigation, high-risk results, or Survival.

## Evidence status

Pure policy tests cover 719/720 seconds, LL02/LL15 amounts, targeted +120, caps, exclusions and mocked callback order/deduplication. Actual CrazyGames QA ad callbacks, consent, blocker/no-fill, Android/desktop portal previews and owner approval remain pending.
