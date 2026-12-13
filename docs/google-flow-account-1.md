# Last Light Salvage — Google Flow Account 1 (standalone prompt)

Generate only the Account 1 assignment below. This prompt does not assume access to Account 2, its project, history or references. It is self-contained; no other prompt or project access is required.

## Common visual lock — self-contained, no shared project assumed

> Original top-down 2D game assets for Last Light Salvage. A deserted industrial city is being brought back online by small salvage rigs. Paint worn graphite and dull copper with teal work lamps and warm amber warnings. Add pastel flooded blues, charcoal ash and deep violet where a district requests it. Solve silhouette first. Art must be legible when a rig occupies 44 screen pixels. Camera orthographic straight overhead, 90° down, no tilted perspective, cast shadows, floor texture baked into actors, depth-crossing terrain sides, fake perspective, text, logos or franchise imagery. Canonical front is screen-up, rear is screen-down. Soft light from the world upper left with neutral local lighting on rotating objects. Export each part transparent or on a clean flat removable matte. Texture should distinguish rust, grille, rubber, glass and wiring without filling the silhouette with scratch noise. Use original mechanical designs and avoid facial caricatures. Produce separate outputs by ID and show pivot guides only in alignment sheets.

Reference geometry: Wren neutral cell 512×512, centre (256,256), nose-up; visible hull 266×385 px; rear socket (256,442); front muzzle (256,86); tool mount (256,185); powered mounts (178,258) and (334,258). Wren collision radius 0.55 m; Atlas 0.68 m. Keep the world camera fixed overhead. Preserve separate layers and exact pivots. Do not bake text, guides, logos or franchise imagery into runtime art.

## Credit and transfer rules

- This account has a hard cap of **50 credits**. The owner initially budgeted 1 second per credit; the screenshot showed Omni 1.2 Flash at 360p charging 6 credits for 16 seconds, so use the displayed cost and keep 1 credit/second only as a conservative ceiling. The still-image cost was not supplied: if Flow displays a cost, count it against this account's 50 and report it before bulk generation. Do not assume stills are free.
- Art/VFX are Flow-only. Use still images and registered atlases; do not spend video credits on motion previews, repeated candidates or covers before gameplay art is complete. Related slices from the same ID family may share a still atlas if each named slice remains distinct and separately registered after import.
- Audio is video with embedded audio, not standalone audio. Omni 1.2 Flash supports 3–10 seconds in the owner's screenshot; never request 13 seconds. Use one 10-second clip for a 76 BPM motif, not two clips. Use a static neutral frame when needed; no dialogue, no music under isolated SFX, no commercial samples, and no unrelated room tone. The agent extracts and splits the embedded audio. If a capture is unusable, one targeted retry maximum; then mark it for agent-generated fallback.
- If credits are exhausted, the agent generates remaining audio IDs locally as original audio. This permission does not extend to art or VFX. Preserve IDs and provenance; never claim agent-generated audio came from Flow.
- Keep originals in Flow/private storage. Upload only approved outputs to the chat workspace, one batch at a time: target at most **5 MB per file / 10 MB per batch**. No rejected variants, 4K originals or duplicate exports. For audio, send one MP4 at a time if extraction is needed; the agent removes the temporary raw video after verification.


## Account 1 assignment — LL01/LL02 visual slice and core audio

Art priority is higher than audio. Generate LL-V01 first and approve it before matching outputs. If stills cost credits, spend this account on the listed art first; generate audio only from the remaining balance. Do not generate Account 2 IDs or repeat outputs already assigned there.

### Visual IDs

- LL-V01: Wren and calibration, full.
- LL-V03: cargo, tether and sockets, full.
- LL-V04: **Riveter only**.
- LL-V05: **Sweep Drone and Beacon Lance only**.
- LL-V06: **Sweeper only**.
- LL-V08: Foundry Yard, full.
- LL-V13: gameplay icons/HUD, full.
- LL-V14: effects stamps, full; if credits are tight, prioritize dust, sparks, muzzle, arcs, shield and edge stamps used by LL01/LL02.

| ID | Flow generation brief and individual outputs |
|---|---|
| LL-V01 Wren and calibration | Generate a compact squat salvage rover with two forward brushes, teal rear power port, full turn view from directly above with N, E, S, W. Separate chassis, left/right wheel pods, front bumper, independent tool mount, hook latch, teal lamp, glass panes, operator light panel and a rub-on scratched state. Export a clean dropped shadow stamp separately. |
| LL-V03 Cargo and sockets | Directly overhead batteries of three target weights, slate shell and teal handles, distinct number-free slot silhouettes. Separate neutral casing, discharged state/window, active ring, broken plate, tether couplers, thin taut segments and loose textured cable, angled link knots, lift sockets, twin sockets, mobile relay socket and optional spare marker. Guides identify rear centre, battery front centre and connector origin. |
| LL-V04 Tools | Above-view art aligned on centred kit mount and front exit guide. Generate Riveter compact paired bore, Pulse Cutter half-fan ceramic plate, Bolt Driver long dark slot, Arc Tap curved prongs, Foam Lance padded nozzle, Hammer Coil flat copper hammer. Outputs each solid base, separate animated axis/heat/aperture plate, short visible charge accent, recoil guide and square display icon.  **ACCOUNT SCOPE: Riveter only; do not generate the other tools.** |
| LL-V05 Devices and modules | Generate Sweep Drone arms/rotors, Guard Ring four separate arc plates, Arc Sentry round body and elevated emitter, Beacon Lance tapered strip, Decoy Cell amber disc. Icons for Tether Guide, Hull Plating, Compact Axle, Field Capacitor and Recycler, separate grade badges as blank UI frames. Use cool charge colours and patterned fallback on disabled plates.  **ACCOUNT SCOPE: Sweep Drone and Beacon Lance only; do not generate other devices/modules.** |
| LL-V06 Small machines | Generate Sweeper with split roller, Snapjaw with two hinged triangular jaws, Rivet Sentry with rotating bore, Haul Jack with articulating rear crank and fork, Beacon Moth with two fan plates, Dock Warden with four distinct hinge plates and exposed centre. Each directly overhead north neutral, open or firing pose reference and disabled/scrap without gore. Separate shells, joint parts and warning light states. 8-direction references only where a gesture requires them.  **ACCOUNT SCOPE: Sweeper only; do not generate the other small machines.** |
| LL-V08 Foundry Yard | Dull amber factory panels with clean grout lines, powder concrete, meaningful alley width. Separate modular pillars, narrow/wide gate, pump mounts, old press arm, crane and side pocket objects. Supply 256 px tile modules, edge variants and a diffuse grunge stamp per material. |
| LL-V13 Consumables and HUD | Separate five component forms bearing, relay, casing, coolant, condenser plus legendary core, scrap, salvage markers, Trust icon, life, dash, power, tether, extraction and settings/gate icons. Set on dark and light contrast proof. UI nine-patch trim, plates hover/focus/pressed/disabled, three workbench slot plate states and locked map tile. 192 px square individual icons, no text. |
| LL-V14 Effects stamps | Generate 8 dust scuffs, 8 steel sparks, 8 copper flecks, 8 short muzzle pulse cells, six cyan arcs, four mist pools, six shield sectors, six thin circular expansion edges, six neutral explosion bursts with hard silhouettes, six light-off waveform footprints, six ash streaks. Transparent, no filled white discs behind actors, no flashing large white fills. |

### Motion and VFX IDs

Generate still pose sheets, not videos. Account 1 owns LL-M01–M09, LL-M10 Sweeper slice, LL-M14 player defeat/disable, LL-M15 extraction and LL-M16 Workshop. It owns LL-FX01–08, LL-FX10 and LL-FX11. Do not generate LL-M11–M13, LL-FX09 or LL-FX12; those belong to Account 2.

| ID | Motion and trigger | VFX / audio |
|---|---|---|
| LL-M01 Rig idle | Tool pivots idly 2° over 1.8 s, pods settle to noise under 1 px, lower lamp intensity only 8% between cycle endpoints. Entire profile stays readable. | LL-S01 loop. |
| LL-M02 Move, steer, brake | Drive rotates toward input over design response time; front tool catches up 70 ms later, pods rotate after chassis 40 ms, brake holds 0–120 ms then neutral. Atlas exaggerates rear follow-through by 3°. Left/right sidesteps show true movement vectors. | LL-S02 motor load and LL-FX01.  **ACCOUNT SCOPE: Wren only; other rigs belong to Account 2 if distinct.** |
| LL-M03 Dash | 0 ms compress pods 5%, forward shift starts from physics. 30 ms outrun two restrained ghost stamps, 130 ms trail decays, 190 ms destroy impulse, 270 ms settle. Cancel forward visual thrust at obstacle tick. | LL-S03 and LL-FX02.  **ACCOUNT SCOPE: Wren only; other rigs belong to Account 2 if distinct.** |
| LL-M04 Hook attempt | Hook rotates toward valid nearest socket during 80 ms prep after accepted action. Link appears at accepted simulation tick. 120 ms connector latch overlay. Invalid attempt moves 2 px and recovers 130 ms with `Too far` feedback. | LL-S04 or S05. FX03 at socket only. |
| LL-M05 Slack to load | Loose link is a short catenary curve. At 85% length the tail catches up over 120 ms; at 98% it follows the true constraint. Show battery body angular inertia at turns, and sparks only from actual scrape. | LL-S06 and FX03. |
| LL-M06 Strain, emergency drop and manual drop | At sustained 250 ms warning rings link ends with stripe. At simulation drop, swing free end 12° over 110 ms, retraces to spool over 240 ms. Cargo stays at its physics location. Pause freezes strain clock. Drop button hold shows 180 ms capacitive fill. | LL-S07 warning, S08 release. FX04. |
| LL-M07 Tool firing | Swivel aim to selected target, then for 0–45 ms draw moving plate and accurate muzzle point. Riveter 4 px recoil at 30 ms settle by 120 ms; Bolt Driver 8 px same timing but 180 ms settle; Pulse Cutter uses 2 px arc recoil; Arc Tap and Foam Lance use a 3 px cap; Hammer Coil 7 px slow swing. Target swap during recoil blends from present pose. | LL-S09 through S14, FX05 family.  **ACCOUNT SCOPE: Riveter only; remaining tools belong to Account 2.** |
| LL-M08 Powered device | Inactive plates remain muted with slash. Upon actual power raise lamp and device silhouette over 220 ms. On loss, lower power lamp in 140 ms and remove effect according to device rule. Guard rings rotate at 12°/s when stable; display local hit sector flash for 90 ms. Drone arms settle in 150 ms. | LL-S15, S16, LL-FX06.  **ACCOUNT SCOPE: Sweep Drone and Beacon Lance only; remaining devices belong to Account 2.** |
| LL-M09 Projectile hit and hull recovery | Align directional spark to impact normal. Recoil hull up to 5° and 3 px display translation over 55 ms then return by 190 ms. Player invulnerability uses subtle patterned rim and limited pulsing; keeps chassis body visible. | LL-S17 materials, LL-FX07. |
| LL-M10 Sweeper / Snapjaw | Sweeper raises brush from 0 to 15° over its last 180 ms of wind-up then sweeps 90° over 0.32 s. Snapjaw brings jaws from 40° open to clamped at 0.68 s, then charges along the captured lane. Both settle 220 ms after attack. | LL-S18, FX08 edge lane.  **ACCOUNT SCOPE: Sweeper only; Snapjaw belongs to Account 2.** |
| LL-M14 Defeat, stagger and scrap | Ordinary machine stagger rotates hull up to 9° for 90 ms, arm offsets lag by 40 ms, recover 220 ms. Disable pose closes or separates the relevant plate; 4–8 controlled fragments then settle by 430 ms, no violent imagery. Player defeat decelerates onscreen, cuts power, transitions to Results after a 420 ms visual handoff. | LL-S24/25, FX10.  **ACCOUNT SCOPE: Wren and Sweeper core; later machines belong to Account 2 if distinct.** |
| LL-M15 Extraction and outcome | 3 s ring fills linearly, additional 1 px outer tick fills by segment. An interrupt visibly retracts the ring over 170 ms. On settled success change sockets from neutral to solid teal at +80 ms; rig locks safely and sheet appears by +400 ms, controls remain gated. Fade lights in ending across five authored shots, each 0.7–1.0 s. | LL-S26 start/cancel/complete, S27 ending signal, FX11/12.  **ACCOUNT SCOPE: LL01/LL02 extraction ring and result; ending lights belong to Account 2.** |
| LL-M16 Workshop, objective, and pause | Equipping slides one attachment from 8 px in 150 ms to true mount. Status tray changes bullet first, then places toast for 2.4 s. New map marker gently raises 4 px over 160 ms, selection focus independent of camera. Follow shared UI below. | LL-S28 and shared UI cues. |

| ID | Exact visual instruction |
|---|---|
| LL-FX01 | Dust behind pods following velocity at 3 events/s max, 4 flecks 250–420 ms, 24 active. Movement direction remains readable. |
| LL-FX02 | Dash ghost between current and previous silhouette at 25/80 ms, 100 ms fade, duplicate opacity ≤0.18. Reduced Effects uses ground stripe only. |
| LL-FX03 | Socket pulse radius 0.12→0.38 m, 200 ms. Arc accents at cargo scrape use physical anchor and 2–5 sparks over 110–240 ms. |
| LL-FX04 | Taut link briefly gains 1 px high-contrast strand. At break place 5 flecks within .25 m and 200 ms. Strain indicator patterned and visible below enemies. |
| LL-FX05 | Distinct thin gold rivet, teal pulses, gray penetrating bolt, cyan chain, low white foam trace and copper hammer pulse. Pins/sparks track simulation velocity, muzzle glow ≤0.28 m and ≤100 ms. Avoid a large bloom around bolted darts. |
| LL-FX06 | Device start 1 m ring pulse 200 ms, Guard Ring has visible 30° hit wedge for 90 ms under effects priority. Warm flashes cap at background luminance +20%. |
| LL-FX07 | Local hit flash and 3–8 sparks, 120–360 ms around normal vector, text optional. Flash-free retains a stroke, small damage icon and brief mechanical recoil. |
| LL-FX08 | Arena warning geometry comes from exact damaging shape. 600–1200 ms warning, patterned edges, simple lane bounds, brief 200 ms afterglow. Max 8 critical overlays; if exceeded, postpone a spawn. |
| LL-FX10 | Defeat uses 4–8 scrap bodies or light flecks, 430–650 ms. Keep max 30 scraps; remove oldest effects rather than core telegraphs. |
| LL-FX11 | Gate ring light progress is from active extraction timer. On success a thin teal flare 450 ms at gate and no repeated effect on reload. |

### UI IDs

Generate UI01–UI07 as underlying plates/icons only. Native text, focus and layout remain separate. No website mockup or baked text.

| Group | Flow prompt and runtime timing |
|---|---|
| UI01 Focus, hover, press | Generate clean base and embossed pressed UI plates, distinct patterned keyboard focus/selected trim and disabled fill. Pointer hover 100 ms to 6% luminance lift. Keyboard focus is immediate, 2 CSS px or thicker in DPI 1. Press depresses 2 px over 55 ms then settles 90 ms. Show disabled without moving control or play an action. |
| UI02 Menu and modal | Generate registered nine-slice corners, matte backing, two widths of separators, large close icon and informational alert mark with no text. Game Home, map and gear transition opacity 130 ms with maximum 5 px movement. Modal backdrop appears immediately, card reveals in 140 ms after game input is blocked. Close over 115 ms, then restore focus. Position within stage safe area and scroll modal content if buttons risk cropping. |
| UI03 Toggle, switch and indicator | Generate off/on plate, no-fill icon and fill version, three thin ring segments plus patterned marks. Toggle thumb slides 90 ms, confirm only after state changed. Critical warnings use shape and readable caption; no more than one flash event per change. Sliders move with input and keep control owner during drag. |
| UI04 Toasts, errors, and locks | Generate narrow dark notification plate with light accent, outlined warning triangle and simple lock/currency glyph. Toast pops up 4 px over 120 ms, stays 2400 ms, fades 150 ms, queue three only. Tutorial hints can be explicitly dismissed and accept game inputs only in allowed regions. Locked state describes the real prerequisite. Errors stay readable and never block retry. |
| UI05 Results and currency | Generate award halo and ledger panel without text, stackable horizontal medal tokens, three tiers and neutral. Result appears after save settles, still navigable while counts animate. Credit total ticks to committed value over 280 ms, reduced motion shows final immediately. Empty states use a neutral icon and one explanatory sentence. |
| UI06 Loading, pause, and ad state | Generate a single neutral world motif in eight evenly rotated cells, tiny pause badge and simple optional reward video glyph. Low-motion loading uses steady labelled progress. Paused HUD is readable and opaque enough to cover action. Ad wait indicator appears while game state blocked. Restore the exact previous screen when settling. No spinner blocks the advertising iframe. |
| UI07 Workshop/map/media variations | Generate tab tails, sign starts/ends, 3 reusable hover hints, simple warning and success marker footprints. Chips, maps, shop and journals use icon plus title. Buttons sit in their intended order at any viewport. Decorative elements behind click targets always remain noninteractive. |

## Account 1 audio — maximum 42 video seconds

Only spend these credits if art is complete or stills are free. Core 1 and 2 are the short SFX/music tests; do not spend extra credits on separate tests. If art consumes the 50-credit pool, skip audio and the agent generates it.

| Priority | Source video | Seconds | Final ID / purpose |
|---|---|---:|---|
| Core 1 | LL-AUD-01-sfx-10s.mp4 | 10 | LL-S03/04/05/07/08/09/15/17/18/26 montage; exact timing below. |
| Core 2 | LL-AUD-02-home-motif-10s.mp4 | 10 | LL-MU1 Power Left; 3 bars at 76 BPM plus short tail, loopable, no vocals. |
| Core 3 | LL-AUD-03-foundry-bed-6s.mp4 | 6 | LL-S29 Foundry; seamless 6-second bed; agent may extend to 12 seconds. |
| Optional 4 | LL-AUD-04-foundry-music-10s.mp4 | 10 | LL-MU2 Foundry base; 4 bars at 96 BPM. |
| Optional 5 | LL-AUD-05-workshop-bed-6s.mp4 | 6 | LL-S29 Workshop; quiet dry room. |

Core totals 26 seconds; optional raises the maximum to 42, leaving 8 credits of conservative 1-credit/second headroom for still-image costs or one targeted retry. Use the displayed credit cost at 360p. Do not generate Account 2 audio IDs.

## Core audio capture — 10 seconds, embedded in video

Generate `LL-AUD-01-sfx-10s.mp4` as a 10-second video with a static neutral frame and isolated embedded audio. Keep the cue order and silence gaps below. The final runtime files are separate; this is a credit-saving source capture, not a mixed SFX track.

```text
0.00–0.50  silence
0.50–0.74  LL-S03 dash
0.74–1.24  silence
1.24–1.46  LL-S04 hook success
1.46–1.96  silence
1.96–2.11  LL-S05 invalid hook
2.11–2.61  silence
2.61–3.06  LL-S07 strain
3.06–3.56  silence
3.56–3.80  LL-S08 release
3.80–4.30  silence
4.30–4.44  LL-S09 Riveter
4.44–4.94  silence
4.94–5.24  LL-S15 device power-up
5.24–5.74  silence
5.74–5.94  LL-S17 metal hit
5.94–6.44  silence
6.44–6.79  LL-S18 Sweeper warning
6.79–7.29  silence
7.29–7.94  LL-S26 extraction settle
7.94–10.00 silence
```

If Flow cannot preserve exact timing, retain cue order and provide actual timestamps. Do not overlap cues or add music beneath them.


| ID / trigger | Flow sound prompt | Timing, channels and priority |
|---|---|---|
| LL-S03 dash | Short compressed electromechanical burst followed by a controlled airy fall. | 0.24 s, v3, −10 dB, Dash onset.  **ACCOUNT SCOPE: One take only; agent generates variants if needed.** |
| LL-S04 hook success | Contact magnet thunk then dry metal latch in two stems with no other machinery. | .10 s thunk then .12 latch, −11 dB. |
| LL-S05 hook invalid | Quiet hollow click with spring tail, shorter and lower than success. | 0.15 s, −18 dB, 400 ms gap. |
| LL-S07 strain warning | Repeating dry three-pip pitch with short gap, compact audible cue under motor. | 0.45 s, −10 dB, once per strain window. |
| LL-S08 release | Spring retract to a light metallic finish; second more forceful snap for overload. | 0.24 s, −13/−9 dB. |
| LL-S09 Riveter | Compact pneumatic shop driver pop with two light dry transients, no real firearm sound. | 0.14 s, v4, −11 dB.  **ACCOUNT SCOPE: One take only; agent generates variants if needed.** |
| LL-S15 device state | Warm rising power-up and distinct quiet descending off tone, isolated. Additional small drone servo, sentry zap, lance ring and soft decoy ping in four clips. | State clip once at transition, 0.2–0.4 s, −15 dB. Device voices −16 dB cap two.  **ACCOUNT SCOPE: Power-up only in the montage; agent handles off/device variants.** |
| LL-S17 material hit | Three separated material groups, metal plate, wet tile, and cracked ceramic. Avoid fleshy impacts. | .15–.28 s, v3 each, −12 dB max 3 at once.  **ACCOUNT SCOPE: Metal hit only; wet/ceramic variants are agent fallback.** |
| LL-S18 Sweeper / Snapjaw warning | Sweeper brush winds up in short rotary rasp. Snapjaw hinge opens and claps twice, separate short and rush takes. | .35/.68 s, −10 dB, warning priority.  **ACCOUNT SCOPE: Sweeper warning only; Snapjaw is agent fallback.** |
| LL-S26 extraction | Separate gate arm, soft pulse tick, interrupted buzz and completed three-pip reward with gentle tail. | .2 s start, quiet tick each full second, .24 cancel, .65 settle once.  **ACCOUNT SCOPE: Extraction settle only; agent handles start/tick/cancel.** |
| LL-S29 district beds | Six isolated beds: quiet Foundry belts, Canal sluice, Signal relay hum, Ash rail wind, Crown electrical air, quiet dry Workshop. No recognizable voice or music. | 12 s each, intro tail separate, around −25 dB; crossfade 700 ms.  **ACCOUNT SCOPE: Foundry and Workshop only, 6-second captures; agent may extend to 12 seconds.** |

| Music ID | Flow music request | Play and mix |
|---|---|---|
| LL-MU1 Power Left | Original restrained analogue-style drone, slowly struck industrial plates, repeating soft four-tone motif, 76 BPM, 16 bars plus tail. | Home, Workshop and reading menus, −23 LUFS.  **ACCOUNT SCOPE: 3-bar 10-second capture plus short tail; agent may extend to 16 bars.** |
| LL-MU2 District Current | Sparse 96 BPM texture, soft low pulse, dulled copper and tuned glass layers. Export aligned intro, exploration base, pressure percussion and extraction layer, each 16 bars. Make one tonal variation per district. | Keep layers in time through phase flips. Crossfade on nearest beat, exit stinger only on settled extraction.  **ACCOUNT SCOPE: Foundry base reference only, 4 bars/10 seconds; agent creates other layers/districts.** |

Unlisted audio IDs are agent fallback after credits are exhausted. Do not generate them in this account.
