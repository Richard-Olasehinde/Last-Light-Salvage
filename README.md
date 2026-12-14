# Last Light: Breach

Original single-player, top-down 2D breach-and-extract game for CrazyGames. Fight through shuttered districts with a live-fire rig, disable the machines, bank your salvage, and reconnect the city. This repository is the dedicated game repo; the handoffs and specs are preserved under `docs/`.

## What ships in the build

- **15 operations** across five districts (Foundry Yard, Canal Works, Signal Row, Ashfields, Crown Terminal) with district finales, authored routes, marked gates and a full Home → map → run → results → armory loop.
- **District Survival**: escalating waves, elite Wardens every fourth wave, supply windows and haul banking through the finale gate.
- **Armory**: rigs, patterned weapons, gadgets (EMP / Frag / Barrier), presets, component recipes and a pinned-recipe workshop.
- **Production art and audio**: all 45 Flow Batch 1+2 assets keyed, trimmed and wired through `src/client/assets.ts`; synthesized weapon/UI cue registry in `src/audio/`.
- **CrazyGames SDK v3 adapter** (`src/platform/`): four build flavours, Data-module saves with local fallback, and the Full-only rewarded / midgame / revive ad states. **Basic is ad-free.**

## Run locally

Requires Node.js 22+ and npm.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`). The dev server binds to `0.0.0.0` for hosted previews.

## Controls

- **WASD / arrows**: move (diagonals normalized). **Mouse**: aim; **hold left click**: fire.
- **Space**: Dash. **Q / F**: gadget. **E**: interact / hold to extract. **P**: pause.
- **Touch**: left half of the arena drives a floating movement stick, right half aims and fires (true multi-touch — the two pointers are independent); on-screen Dash / Gadget / Interact buttons; portrait shows a passive rotate gate.
- Escape is deliberately never bound (the browser keeps it for fullscreen exit).

## Test and build

```bash
npm test                # unit (sim, progression, storage, ads, audio, clock, survival)
npm run test:browser    # Playwright smoke: campaign run, mobile twin-stick, settings
npm run build           # typecheck + production bundle + manifest check
npm run build:basic     # ad-free CrazyGames flavour
npm run build:full      # CrazyGames Full flavour (ads stay off until owner approval)
npm run build:qa        # QA flavour (fixtures + diagnostics, separate save namespace)
npm run package         # release ZIP under release/ with checksum manifest
npm run test:package    # extracted-root HTTP smoke of that ZIP
```

Build flavours are `local`, `qa`, `crazygames-basic`, and `crazygames-full`, selected at build time via `VITE_BUILD_FLAVOR` (see `.env.example`). Basic is ad-free with zero ad requests. Full baseline rewarded is the only placement when owner approval is enabled (`VITE_ADS_ENABLED=true`); targeted Workshop reward and midgame are separate default-off flags. No query parameter or DevTools switch can enable them.

## Specs and evidence

- Design, Flow production, and QA/launch: `docs/04-breach-design.md`, `docs/05-breach-flow.md`, `docs/06-breach-qa-launch.md`.
- CrazyGames requirements, advertising policy and release tracking: `docs/03 - Implementation QA and Launch.md`, `docs/ads-policy.md`, `docs/release-checklist.md`.
- Engineering decisions: `docs/decisions.md`. Evidence screenshots: `docs/evidence/`.

## Engineering decisions

TypeScript + native Canvas 2D + accessible DOM; no runtime engine or backend. Deterministic 60 Hz simulation is isolated from rendering, storage and SDK calls, with pooled projectiles/sparks/casings/explosions for low-end devices.
