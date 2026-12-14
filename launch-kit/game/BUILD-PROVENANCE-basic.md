# Build provenance — Last Light: Breach (BASIC Launch)

| Field | Value |
|---|---|
| Build ID | `basic-8c8aa3f-20261214` |
| Flavor | `crazygames-basic` |
| Source commit | `8c8aa3f09dfc4943aaf6ae1b6ec5c73ef6991993` |
| Built (UTC) | 2026-12-14T22:05:46.745Z |
| Ads flag | `VITE_ADS_ENABLED=false` (Full is rebuilt with `true` only after platform approval) |
| Files | 52 |
| Uncompressed | 3.68 MB |
| Initial entry (HTML+JS+CSS) | 0.15 MB |
| ZIP | `last-light-breach-basic.zip` — 3.57 MB |
| ZIP SHA-256 | `98da7adfb3371eb01e631314e4996df7a660afc3af7f329fb57bc27e692c95b8` |

## Upload

1. CrazyGames Developer Portal → your game draft → **Upload new version**
   (clear old files in the box first; never **Delete submission**).
2. Drag the top-level contents of `release/last-light-breach-basic-upload/`
   ( `index.html`, `assets/`, `asset-manifest.json` ) directly into the
   upload box — or upload the ZIP if the portal accepts archives.
3. Settings: **HTML5**, **Mobile supported**, **Landscape** orientation
   (re-check after upload), **Yes — Data Module**, **SDK Mute = on**,
   **Online multiplayer = off**, **Ads OFF** for Basic.
4. Listing copy, covers, preview videos and the hosted-preview QA
   checklist: `docs/CRAZYGAMES-LAUNCH-SHEET.md`.

Packaged `index.html` includes the official static SDK v3 tag
`https://sdk.crazygames.com/crazygames-sdk-v3.js`; the bundle never
injects scripts dynamically.
