# Status after the Breach pivot

> **This checklist tracks milestone 01 of the original towing design (LL01–LL02).** The shipped release candidate is **Last Light: Breach** (docs/04–06): 15 operations LB01–LB15, District Survival, armory gadgets, Flow Batch 1+2 art wired, synthesized audio, four build flavours with Basic ad-free. The engineering items below remain directionally valid; campaign/asset/LL-specific rows describe work that the pivot replaced. Still genuinely pending for submission: CrazyGames portal + physical-device QA, real ad callbacks in portal QA, release media (three covers + two silent 15–20 s previews), a 45-minute device soak, and owner approval before any upload.

# Release checklist — status at milestone 01

This is a tracking checklist, not a release claim. The authoritative full checklist is `03 - Implementation QA and Launch.md`.

## Implemented / local evidence

- [x] Dedicated repo, branch, three plans under `docs/`.
- [x] TypeScript + native Canvas/DOM decision recorded; 60 Hz simulation and interpolation.
- [x] LL01 movement, auto-fire, hookup, A/B power, towing, optional cargo, short/wide routes, extraction, results, Workshop and LL02 continuation.
- [x] LL02 socket objective and permanent Sweep Drone unlock path.
- [x] Versioned save, explicit v0 migration, duplicate receipt protection, local checkpoint, abandon and failure paths.
- [x] Basic ad-free flags and Full baseline policy; targeted and midgame default-off; mocked callback tests.
- [x] Unit tests, headless Chromium integration, mobile emulation and screenshots retained.
- [x] Deterministic 30/60/120/144/165 Hz clock parity and the four-tick catch-up cap.
- [x] Milestone ZIP integrity and extracted-root HTTP smoke; source commit, build ID and checksum recorded in the package manifest.

## Still pending — do not submit yet

- [ ] Remaining 23 campaign operations, five signature finales, ending and postgame unlocks.
- [ ] Four rigs and all tool/device/module behaviors; contracts, five Survival maps, Cross-City Survival and records.
- [ ] Google Flow approval and import for art/VFX: LL-V01–V16, LL-M01–M16, LL-FX01–FX12 and UI01–UI07. Audio IDs LL-S01–S29, LL-MU1–MU4 and UI-S01–S06 may be Flow video-embedded captures or original agent-generated fallback after the owner’s 100-credit pool is exhausted. Manifest hashes, pivots, atlas checks and provenance must distinguish the source.
- [ ] Actual physical Android control recording and 30-minute stress capture; actual iPhone/tablet where supported.
- [ ] Actual CrazyGames desktop and Android QR previews with the same build ID, Data toggle, lifecycle events, orientation, fullscreen and save sync.
- [ ] Real rewarded/midgame callbacks in CrazyGames QA, including start/finish/error/no-fill/adblock/duplicate/out-of-order/save failure; owner approval before activation.
- [ ] Full save migration and recovery tests in actual portal, guest/account transitions and cross-device debounce.
- [ ] 45-minute device soak, 30/60/120/144/165 Hz parity, all required viewport sizes, reduced motion/effects/mute and hidden-tab checks.
- [ ] Release media: 1920×1080, 800×1200, 800×800 covers; silent 1920×1080 and 1080×1620 previews, 15–20 seconds, truthful gameplay.
- [ ] Final package integrity, extracted-root HTTP smoke, file/size limits, source commit/build ID/checksum, and owner approval before submission.
