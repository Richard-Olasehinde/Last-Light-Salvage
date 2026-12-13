# Last Light Salvage

Original single-player, top-down 2D salvage and extraction game for CrazyGames. This repository is the dedicated game repo; the handoffs are preserved under `docs/`.

## Milestone 01 — playable engineering build

- LL01 **First Power**: one Sweeper, automatic Riveter, B01 hookup, optional B02, A/B power priority, towing weight, short service gap, wide bypass, 3-second extraction, and a saved receipt.
- LL02 **The Side Gate**: two Sweeper spawns, two distinct battery/socket installs, extraction, and permanent Sweep Drone unlock on clear.
- Home → run → Results → Workshop → next operation; local checkpoints, failure/abandon, three presets, settings, help, and the full 25-operation map data.
- The remaining 23 operations, district finales, contracts, Survival, ending, and approved production assets are deliberately **not claimed complete** in this milestone.
- Native collision geometry and semantic UI are engineering aids only. No substitute production sprites or VFX are shipped; temporary silence is intentional. The [copy-ready Google Flow master request](docs/google-flow-master-request.md) contains all numbered briefs, a 100-credit cap, embedded-audio capture and small-batch transfer rules. For disconnected accounts, use the standalone [Account 1 prompt](docs/google-flow-account-1.md) and [Account 2 prompt](docs/google-flow-account-2.md). The owner has authorized original agent-generated audio for IDs not covered after Flow credits are exhausted; none is shipped yet.

## Run locally

Requires Node.js 22+ and npm. The browser test setup includes a pinned Chromium binary through npm; no browser download from a third-party CDN is required.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite (default `http://localhost:5173`). The dev server binds to `0.0.0.0` for hosted previews.

## Controls

- **WASD / arrows**: drive; diagonal input is normalized.
- **Space**: Dash; **E**: Hook or Extract (gate takes priority); **Q**: drop rear cargo.
- **P**: pause; **C**: cancel extraction.
- Touch: floating left stick, 56 px action buttons, 180 ms Drop hold, native portrait gate.
- Right click / tap a machine: optional 3-second target priority.

## Test and build

```bash
npm test
npm run test:browser
npm run build
npm run package
npm run test:package  # optional repeat of the extracted-root HTTP smoke
```

`npm run package` creates a milestone ZIP under `release/` with `index.html` at its root and a checksum manifest. It also checks ZIP integrity and serves the extracted root locally to verify the HTML, relative JS/CSS and asset manifest. It is not a submission package: Flow art/VFX, approved audio (Flow-derived or authorized agent fallback), and actual CrazyGames portal/device/ad tests remain pending.

Build flavours are `local`, `qa`, `crazygames-basic`, and `crazygames-full`. Basic is ad-free. Full baseline rewarded is the only placement when owner approval is enabled; targeted Workshop reward and midgame are separate default-off flags. See `.env.example` and [ad policy](docs/ads-policy.md).

## Engineering decisions

TypeScript + native Canvas 2D + accessible DOM; no runtime engine or backend. Deterministic 60 Hz simulation is isolated from rendering, storage and SDK calls. See [decisions](docs/decisions.md), [milestone evidence](docs/milestone-01.md), and the [release checklist](docs/release-checklist.md).
