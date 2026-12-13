# Engineering decisions — milestone 01

## Engine and architecture

- **TypeScript + browser-native Canvas 2D + semantic DOM**. No second engine for menus and no backend. Canvas draws collision geometry and exact gameplay indicators only; DOM owns readable labels, focus and controls.
- Simulation is fixed at 60 Hz, capped at four catch-up ticks, with interpolated previous/current display poses. Stable IDs and a pure event stream drive combat, towing, extraction and payouts.
- The repo is dedicated to Last Light Salvage. The three handoffs are preserved verbatim under `docs/` with their cross-links intact.

## First-operation interpretation

- LL01 uses **training loans** for Sweep Drone (A) and Beacon Lance (B). They are not permanent ownership; Sweep Drone unlocks for real after LL02 and Beacon Lance after LL15. This makes the handoff's “first battery activates a second tool” and the two-cargo power decision observable in the first operation without changing permanent unlocks.
- The default priority is **B-first** so one Wren cell falls back to A and two cells wake B. The Workshop switch can select A-first; field assignment is disabled. This is a loadout choice, not a balance change.
- B02 is a clearly marked optional spare in LL01. It is worth 70 scrap if carried out. The short route is authored for one battery; the wide bypass is authored for two. The simulation test drives both routes through public state transitions.
- Perfect optional delivery currently means optional cargo retained, not dropped, and zero hostile damage. It awards the optional Trust medal once per operation. This interpretation is logged for owner review; no Trust is sold or ad-gated.
- Campaign field score is currently `100 × machinesDisabled + 22 × carriedCells + floor(activeSeconds/5)` for readable Results telemetry. It is not used for progression, economy, or leaderboards; the handoff specifies a Survival formula but not a campaign score formula.

## Presentation and onboarding

- A clean profile boots straight into LL01 gameplay (orientation gate first when coarse/portrait); Home is reached from the brand button so the very first impression is the run. `freshProfile` keeps this one-shot: after any gate, checkpoint or dismissal it never re-triggers.
- Every screen carries a first-visit guide card (`tour:*` keys in preferences, dismissed via Got it or ×, replayable through the existing restart flow): Home explains Play/Map/Workshop/keys, Active explains drive/hook/dash/extraction, Map, Workshop and Results explain their parts. Guidance is local, dismissible and replayable per the design doc.
- The Home guide floats bottom-right (viewport-anchored) on desktop so the primary CTA stays visible at 907×510 through 1280×720 on the very first visit; it returns to normal flow below 760px. Home spacing was compacted to fit 720p without scrolling.
- Settings gear and orientation arrow are inline SVG: the Playwright evidence font (OpenSans) lacks ⚙/↻, and real devices are not guaranteed to have them either. `↗` stayed text because it exists in DejaVu/OpenSans fallbacks and in the handoff copy.
- Menu chrome follows the handoff, not web convention: no top navigation links, no boxed monogram, no build pill. Home is title + operation card + play button per docs/01 ("Home opens with Start recovery").
- Panels and buttons compose the Flow UI02/UI01 kit per docs/02: panel backings, nine-slice teal frame and steel button plates are sliced by hand into `assets/ui/` and applied from `styles.css`; all text stays live.

## Production and release boundaries

- Google Flow is unavailable as a connector in this session. The complete copy-ready package is `docs/google-flow-master-request.md`; it now includes the owner’s 100-credit total cap, embedded-audio video captures and small-batch transfer rules. No substitute production art or VFX is authorized. The owner explicitly authorized original agent-generated audio for IDs left after Flow credits are exhausted; none is generated or shipped yet. Engineering chrome (build pill, engineering footer text, schematic coordinate labels) renders only in the QA flavor; Local, Basic and Full players never see it. Audio remains intentionally silent until wired.
- Basic has zero ad requests and no reward row. Full baseline is owner-flagged and uses the saved extraction bonus only. Targeted Workshop reward and midgame are separate default-off flags. The LL05 midgame boundary is 720 active Campaign seconds, after saved haul/Trust/district unlock, and only on direct Continue to Canal Works.
- Local and QA saves use separate namespaces. Basic and Full share the public save key/version. Hosted mode never silently falls back to local storage if SDK Data is unavailable.
- Physical Android, actual CrazyGames desktop/Android previews, real ad callbacks, production asset approval, and submission are not claimed by this milestone.
