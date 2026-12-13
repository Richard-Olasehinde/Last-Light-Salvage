# Milestone 01 — hard choices and controls

## Scope delivered

LL01 and LL02 are playable. The first operation demonstrates one-cell A power versus two-cell B power, the 9% speed and 10% turn penalty per cell, the short service gap versus wide bypass, optional +70 scrap, and a 3-second extraction. The browser integration carries two cells out, banks 95 base + 70 optional scrap, 1 Bearing and 2 Trust, opens Workshop, returns to Results, and starts LL02.

## Evidence

- `npm test`: 32 deterministic unit tests (simulation, progression, fixed clock, ad policy and mocked callbacks, save recovery and mute reasons).
- `npm run test:browser`: 3 Chromium integration tests, including public keyboard movement, pause/resume, optional cargo, extraction, Workshop return and LL02 continuation; mobile emulation checks landscape controls and portrait gating; keyboard settings checks focus trapping and Escape restoration.
- `npm run build`: TypeScript strict check and Vite production build; manifest copied to `dist/`.
- `npm run package`: builds a fresh local milestone ZIP with `index.html` at the root, checks ZIP integrity and runs an extracted-root HTTP smoke for the HTML, relative JS/CSS and manifest. The manifest records the source commit, build ID, flavor, file sizes and SHA-256. `npm run test:package` repeats the HTTP smoke against the latest package metadata.
- Screenshots: [Home](evidence/milestone-01-home.png), [first-visit guide](evidence/milestone-01-tutorial.png), [one cargo](evidence/milestone-01-active.png), [two cargo](evidence/milestone-01-two-cargo.png), [saved Results](evidence/milestone-01-results.png), [montage](evidence/review-montage.png).

Presentation refresh: clean profiles boot directly into LL01 (Home via the brand button), and Home, Active, Map, Workshop and Results each show a persisted first-visit guide card. The Home guide floats so the primary action stays on screen at the 907×510 and 1280×720 QA sizes. See `docs/decisions.md` → Presentation and onboarding.

The browser tests use local-only read telemetry on the canvas for waypoint navigation; they never mutate state or expose a production fixture. Run `UPDATE_SCREENSHOTS=1 npm run test:browser` to deliberately refresh the committed captures. They are not physical Android or actual CrazyGames portal evidence. The fixed-clock unit test verifies parity at 30/60/120/144/165 Hz; this is not physical-device performance evidence.

## Remaining release evidence

Physical Android recording, actual CrazyGames desktop/Android previews, real ad callbacks, approved Flow assets/audio, full campaign and postgame modes are pending. Do not treat this milestone package as submission-ready.
