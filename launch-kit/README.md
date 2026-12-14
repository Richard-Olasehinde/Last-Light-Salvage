# Last Light: Breach — Launch Kit

Everything needed to publish **Last Light: Breach** on CrazyGames, staged in
one folder. Built 2026-12-14 from commit `8c8aa3f` (+ launch-prep changes on
`arena/e5230406-last-light-salvage`).

## Contents

```
launch-kit/
├── CRAZYGAMES-LAUNCH-SHEET.md     ← copy-paste portal form values + QA checklist
├── game/
│   ├── last-light-breach-basic.zip      ← UPLOAD THIS FIRST (ads OFF, 3.57 MB)
│   ├── last-light-breach-full.zip       ← staged only; rebuild ads-ON after approval
│   ├── BUILD-PROVENANCE-basic.md        ← Build ID, commit, flags, SHA-256
│   └── BUILD-PROVENANCE-full.md
├── media/
│   ├── covers/                   ← 16:9 1920×1080, 2:3 800×1200, 1:1 800×800 (JPG+PNG)
│   ├── covers-clean/             ← textless masters for re-crops/localisation
│   ├── videos/                   ← 16:9 + 2:3 silent MP4, 17.2 s / 17.1 s, H.264 yuv420p
│   └── screenshots/              ← 4 in-engine gallery stills, 1920×1080
└── README.md                     ← this file
```

## Verification

- ZIP SHA-256 matches `game/BUILD-PROVENANCE-*.md` (re-run `sha256sum` to
  confirm after download).
- Basic build: exactly one static `crazygames-sdk-v3.js` tag, zero dynamic
  script injection, `adsEnabled=false` compiled in, no external URLs in the
  JS bundle, no ad-network patterns.
- Gates at packaging time: `tsc` 0 errors · unit **40/40** · browser
  **4/4** · build 52 files / 3.68 MB · manifest 48/48 approved
  (provenance `flow-batch2`).

## Fetching this folder to a local machine

After the branch is pushed to GitHub:

```bash
git clone --depth 1 --filter=blob:none --sparse \
  https://github.com/Richard-Olasehinde/Last-Light-Salvage.git
cd Last-Light-Salvage
git sparse-checkout set launch-kit
```

Or download a single file straight from the browser:

```
https://raw.githubusercontent.com/Richard-Olasehinde/Last-Light-Salvage/<branch>/launch-kit/game/last-light-breach-basic.zip
```

## Publish order

1. Upload `game/last-light-breach-basic.zip` + `media/` per the slot map in
   `CRAZYGAMES-LAUNCH-SHEET.md`.
2. Fill the portal form from the sheet (title, tags, descriptions, toggles).
3. Run the sheet's hosted-preview QA checklist on real devices.
4. Submit Basic for review (ads OFF).
5. After approval: `VITE_ADS_ENABLED=true npm run package:full`, rebuild the
   Full provenance, upload Full with ads ON.
