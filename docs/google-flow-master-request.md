# Last Light Salvage — copy-ready Google Flow master request

Copy this entire file into the Last Light Salvage Flow project. It is one production package: preserve every numbered brief and stable output ID below. The owner update at the top controls credit use, embedded-audio capture and transfer size; the numbered briefs remain the art, anchor and timing specification. Generate LL-V01 first and approve it before matching outputs. Core audio captures 1 and 2 are the short SFX/music tests; do not spend extra credits on separate tests. Temporary silence is allowed only for local engineering; release requires approved Flow art/VFX and either Flow-derived or explicitly authorized agent-generated audio.

## Owner update: 100-credit ceiling, embedded audio and small transfers

This section takes precedence where the older numbered brief says to generate every audio item in Flow, use unlimited variants, or upload raw sources. The numbered specifications below remain authoritative for art, anchors, timing, IDs and gameplay. Do not silently omit an ID: if credits or a Flow limitation block it, report the exact ID and stop rather than inventing a substitute.

**Two disconnected accounts:** this file is the full reference, not a prompt to paste into both accounts. Use the standalone `docs/google-flow-account-1.md` and `docs/google-flow-account-2.md` prompts instead. Each includes its own common visual lock, 50-credit cap, assigned IDs and audio queue. Account 2 assumes no shared project, history or references; manual reference-file upload is optional, not required.

### Hard limits

- Two accounts maximum: 50 credits each, **100 credits total across both accounts**, including retries. The owner initially budgeted 1 second per credit; the Flow screenshot showed Omni 1.2 Flash at 360p charging 6 credits for 16 seconds, so use the displayed cost for that model and keep 1 credit/second only as a conservative ceiling. Do not spend 100 video seconds plus an assumed unlimited image allowance.
- The credit cost of still images was not supplied. If Flow displays a still-image cost, count it against the same 100-credit pool and report that cost before bulk generation. Do not assume stills are free. If the pool cannot cover every visual group, prioritize the order below and report the remaining IDs; do not replace missing production art with agent-generated or hand-drawn art.
- Use **still images and registered atlases** for art, VFX stamps and motion pose sheets. Do not spend video credits on animation previews, cover variations or repeated candidates. Runtime motion is driven by the simulation and approved still layers.
- **Flow cannot output standalone audio in this setup.** For any audio request, generate a short **video with embedded audio**. The incidental picture may be a static neutral dark frame or a simple view of the fictional object; the audio is the deliverable. Omni 1.2 Flash supports 3–10 seconds in the owner’s screenshot; never request 13 seconds. Use one 10-second clip for a 76 BPM motif (three bars plus a short tail), not two clips. Do not add dialogue, music to isolated SFX, unrelated room tone, commercial samples or recognizable copyrighted material.
- After the credit pool is exhausted, the coding agent will generate the remaining audio locally as original SFX, ambience and instrumental music. This permission applies to audio only, not art or VFX. Keep the original IDs and record provenance as `flow-video-audio` or `agent-generated-audio`; never claim agent-generated audio came from Flow.
- Use one approved reference and reuse it. Do not generate alternatives unless the owner requests them. A failed or unusable output consumes credits; allow at most one targeted retry for a critical anchor or unusable audio, then report it and stop.

### What to generate first

1. **LL-V01 Wren**: approve the overhead neutral reference, silhouette, scale, and exact anchors before any matching output. This is the visual lock for the game.
2. **LL01/LL02 playable slice**: LL-V03 cargo/tether; LL-V06 Sweeper only; LL-V08 Foundry; LL-V04 Riveter; LL-V05 Sweep Drone and Beacon Lance; LL-V13 gameplay icons; LL-V14 and LL-FX01–08/11 stamps used by those encounters; relevant LL-M01–M10/M15 pose sheets; UI01–UI07 underlying plates. Keep native text, focus and layout separate from art.
3. **Remaining full game**: LL-V02 other rigs; remaining LL-V04/05 gear; remaining LL-V06 machines; LL-V07 signatures; LL-V09–LL-V12 districts; LL-V16 maps/ending; remaining motion and FX records. LL-V15 covers and listing media are last, not a reason to spend credits before gameplay art is complete.
4. Related parts from the **same ID family** may share one still atlas to conserve credits, but each named slice must remain distinct, have clear cell boundaries and 12 px padding, and be separately registered after import. Do not merge unrelated groups into a flattened scene. Supply a simple cell map/reading order and a separate pivot/anchor guide; do not bake guides into runtime art.
5. No website mockups, landing-page cards, isometric tilt, fake 3D, text baked into sprites, franchise references or hand-drawn substitutes. The target is an overhead industrial salvage game: worn graphite/dull copper, teal work lamps, amber warning shapes, and a rig legible at 44 screen pixels.

### Audio: credit-safe capture plan

The final audio bank still contains every LL-S, LL-MU and UI-S ID listed below. The following are **source video captures**, not extra runtime asset IDs. If still images use credits, generate art first and spend only the remaining balance on this queue. Do not spend optional audio credits while required art remains blocked.

| Priority | Source video | Seconds | Final IDs / purpose |
|---|---|---:|---|
| Core 1 | `LL-AUD-01-sfx-10s.mp4` | 10 | LL-S03 dash; LL-S04 hook success; LL-S05 invalid hook; LL-S07 strain; LL-S08 release; LL-S09 Riveter; LL-S15 device power; LL-S17 metal hit; LL-S18 Sweeper warning; LL-S26 extraction settle. One isolated cue at a time, separated by silence. |
| Core 2 | `LL-AUD-02-home-motif-10s.mp4` | 10 | LL-MU1 Power Left: 3-bar 76 BPM instrumental motif plus short tail, loopable; agent may extend/arrange to the documented 16 bars if credits are exhausted. No vocals. |
| Core 3 | `LL-AUD-03-foundry-bed-6s.mp4` | 6 | LL-S29 Foundry: quiet belts/industrial air; seamless 6-second capture, agent may extend/loop to the documented 12 seconds. |
| Optional 4 | `LL-AUD-04-foundry-music-10s.mp4` | 10 | LL-MU2 Foundry base reference, 4 bars at 96 BPM; agent may create matching pressure/extraction layers. |
| Optional 5 | `LL-AUD-05-workshop-bed-6s.mp4` | 6 | LL-S29 Workshop: quiet dry room, no voices or music. |
| Optional 6 | `LL-AUD-06-survival-motif-9s.mp4` | 9 | LL-MU3 Long Haul: 4 bars at 108 BPM; agent may build the rest layer. |
| Optional 7 | `LL-AUD-07-ending-motif-10s.mp4` | 10 | LL-MU4 All Lights: 3 bars at 76 BPM plus short tail, warm resolution; agent may extend to 16 bars. |
| Optional 8–11 | `LL-AUD-08-canal-bed-6s.mp4`, `LL-AUD-09-signal-bed-6s.mp4`, `LL-AUD-10-ash-bed-6s.mp4`, `LL-AUD-11-crown-bed-6s.mp4` | 6 each | LL-S29 Canal, Signal, Ash and Crown; agent may extend each to 12 seconds. |

Core audio totals **26 seconds**. Account 1 has a maximum of 42 video seconds; Account 2 has a maximum of 43. The combined recommended video queue is **85 seconds**, leaving 15 credits of conservative 1-credit/second headroom across the two accounts for still-image costs or targeted retries; actual displayed credit cost may be lower at 360p. If stills cost credits, subtract those costs first. If art consumes the pool, the agent generates all audio. Do not spend credits on long full music stems, repeated takes, or raw motion video before the art is complete.

Suggested exact timing for `LL-AUD-01` (seconds; silence between cues is intentional):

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

If Flow cannot preserve exact timing, keep the same cue order and provide a timestamp note; the agent will split by the actual boundaries. Keep each cue isolated, do not overlap them, and do not add a music bed to the SFX montage. The final runtime files are separate; the montage is only a credit-saving source capture. For music and ambience, keep a clean loop boundary and no abrupt edit.

### Transfer and storage rules — do not upload anything yet

- Keep originals in the Flow project or on the owner's device/private storage. Do not upload all raw videos, rejected variants, 4K PNGs or duplicate exports to the chat workspace.
- Send only approved outputs, one small batch at a time. Target **no more than 5 MB per file and 10 MB per batch**; wait for acknowledgment before the next batch. If an approved file is larger, send a lossless WebP or the minimum required resolution and keep the original privately.
- For art: PNG with transparency, or lossless WebP where supported. Do not send JPG for alpha sprites. Actors/props: minimum 1024 px long edge; area textures: 1536–2048 px as specified; icons: 384 px. Use an atlas for related slices rather than uploading many tiny files.
- For audio: if possible, send extracted mono SFX or stereo music/ambience as OGG/MP3; otherwise send one MP4 at a time, preferably 720p/24 fps with a static frame. The agent will extract the audio, verify it, and remove the temporary raw video after confirmation. Do not send raw 48 kHz WAV archives unless explicitly requested; keep them privately if desired.
- Name files with their stable IDs, e.g. `LL-V01__chassis.png`, `LL-V08__foundry-atlas.png`, `LL-AUD-01-sfx-10s.mp4`. Include the output ID, resolution, anchor/cell map, approval status and Flow generation ID if available. Do not upload unselected variants.
- Raw sources stay outside Git and the game bundle. Only optimized approved runtime assets and manifest entries are retained. The agent will report each batch's size and stop if storage is tight.

### What to do if Flow cannot deliver a required item

- For art/VFX: return the exact blocked ID and reason. Do not generate a substitute in another tool or in code; wait for an approved Flow output or a revised owner instruction.
- For audio: if the video has no usable embedded audio, do not keep retrying. Mark the cue for the agent's original audio fallback and continue with art. No copyrighted samples, no speech/voice requirement, and no claim that an audio file was generated by Flow when it was not.
- If the prompt is too long for a Flow field, paste this top policy plus the relevant numbered rows in order into the same project, preserving the same master references and IDs. Do not treat those chunks as separate creative directions.


## Expected IDs and required references

IDs below are stable manifest IDs. A slash names a separately registered output; ranges such as 01..08 mean one file per number. Preserve exact group IDs in filenames and manifest entries. Use the detailed numbered briefs below as authoritative for every named part, timing and output.

| Group ID | Expected output ID(s) | Required reference |
|---|---|---|
| LL-V01 | LL-V01/chassis; wheel-pod-left; wheel-pod-right; front-bumper; tool-mount; hook-latch; teal-lamp; glass-panes; operator-light-panel; scratched-state; shadow-stamp; N/E/S/W alignment | Master visual prompt; this is the first neutral reference. |
| LL-V02 | LL-V02/Dart; Relay; Atlas — each body/pods/mounts/hook/lamps/damage/status-01..08; Atlas/hatch | Approved LL-V01 neutral anchors and registration. |
| LL-V03 | LL-V03/weight-01..03; casing; discharged; active-ring; broken-plate; couplers; taut-segments; loose-cable; knots; lift/twin/mobile-relay sockets; spare-marker | Approved LL-V01 rear socket (256,442) and collision radii. |
| LL-V04 | LL-V04/Riveter; Pulse-Cutter; Bolt-Driver; Arc-Tap; Foam-Lance; Hammer-Coil — base/axis/heat/aperture/charge/recoil/icon each | Approved LL-V01 front muzzle (256,86) and mount (256,185). |
| LL-V05 | LL-V05/Sweep-Drone; Guard-Ring; Arc-Sentry; Beacon-Lance; Decoy-Cell; Tether-Guide; Hull-Plating; Compact-Axle; Field-Capacitor; Recycler; grade-badges | Approved LL-V01 mounts (178,258)/(334,258); LL-V04 kit alignment. |
| LL-V06 | LL-V06/Sweeper; Snapjaw; Rivet-Sentry; Haul-Jack; Beacon-Moth; Dock-Warden — shell/joints/warning/open/disabled/scrap | Approved LL-V01 scale and neutral lighting; master visual prompt. |
| LL-V07 | LL-V07/Stamp-Press; Floodgate-Engine; Relay-Crown; Boiler-Keeper; Grid-Keeper — full/weak/plate/core/closed/open/disabled; floor-shadow; lanes; shutdown | Approved LL-V06 grammar plus LL-V01 scale; File 01 boss timings. |
| LL-V08 | LL-V08/tiles-256; edge-variants; pillars; narrow/wide-gates; pumps; press-arm; crane; side-pocket; grunge-stamps | Approved LL-V01; Foundry swatches; File 01 LL01–LL05. |
| LL-V09 | LL-V09/channel-fill; dry-top; walkway; draw-gates; valve; pumps; tank; railing; causeway; water-beads; ripples | Approved LL-V01/LL-V08 tile scale; Canal swatches; LL06–LL10. |
| LL-V10 | LL-V10/platforms; towers; antennae; floor; belt-trench; relay-sockets; warning-plates | Approved LL-V01/LL-V08 tile scale; Signal swatches; LL11–LL15. |
| LL-V11 | LL-V11/asphalt; ash-marker; rails; planks; service-pad; siding; pressure-grate; shutters; soot | Approved LL-V01/LL-V08 tile scale; Ash swatches; LL16–LL20. |
| LL-V12 | LL-V12/floor; entrance; lane-gates; grid-plinth; capture-portal; city-patches-off/on; pylons | Approved LL-V01/LL-V08 tile scale; Crown swatches; LL21–LL25. |
| LL-V13 | LL-V13/bearing; relay; casing; coolant; condenser; legendary-core; scrap; salvage; Trust; life; dash; power; tether; extraction; settings/gate; UI-trim; plate-states; slot-states; locked-map | Approved LL-V01 palette; UI01–UI07 native layout references. |
| LL-V14 | LL-V14/dust-01..08; sparks-01..08; flecks-01..08; muzzle-01..08; arcs-01..06; mist-01..04; shields-01..06; edges-01..06; bursts-01..06; waveform-01..06; ash-01..06 | Approved LL-V01/LL-V04/LL-V06; LL-FX01–LL-FX12 exact budgets. |
| LL-V15 | LL-V15/cover-16x9; cover-2x3; cover-square | Approved LL-V01 with two LL-V03 batteries and one LL-V06 machine; quiet title area, no text. |
| LL-V16 | LL-V16/Foundry; Canal; Signal; Ash; Crown — map-before/after/markers/panorama; Crown/world-relight | Approved LL-V08–LL-V12 matched layouts; LL-V01 scale; ending shot plan. |
| LL-M01 | LL-M01/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V01; LL-S01 |
| LL-M02 | LL-M02/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V01/LL-V02; LL-S02; LL-FX01 |
| LL-M03 | LL-M03/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V01/LL-V02; LL-S03; LL-FX02 |
| LL-M04 | LL-M04/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V01 hook; LL-V03 sockets; LL-S04/05; LL-FX03 |
| LL-M05 | LL-M05/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V03 cable/cargo; LL-S06; LL-FX03 |
| LL-M06 | LL-M06/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V03 cable; LL-S07/08; LL-FX04 |
| LL-M07 | LL-M07/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V04 tools; LL-S09–S14; LL-FX05 |
| LL-M08 | LL-M08/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V05 devices; LL-S15/16; LL-FX06 |
| LL-M09 | LL-M09/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V01/LL-V06; LL-S17; LL-FX07 |
| LL-M10 | LL-M10/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V06 Sweeper/Snapjaw; LL-S18; LL-FX08 |
| LL-M11 | LL-M11/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V06 Sentry/Haul Jack; LL-S19/20; LL-FX08/04 |
| LL-M12 | LL-M12/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V06 Moth/Warden; LL-S21/22; LL-FX08/09 |
| LL-M13 | LL-M13/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V07 signatures; LL-S23; LL-FX08/09; File 01 timings |
| LL-M14 | LL-M14/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V01/LL-V06; LL-S24/25; LL-FX10 |
| LL-M15 | LL-M15/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V03/LL-V12 gate; LL-S26/27; LL-FX11/12 |
| LL-M16 | LL-M16/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate | LL-V04/LL-V05/LL-V13; UI01–UI07; LL-S28 |
| LL-FX01 | LL-FX01/transparent-stamps; separate named cells | LL-V14; LL-V01/LL-V03 |
| LL-FX02 | LL-FX02/transparent-stamps; separate named cells | LL-V14; LL-V01/LL-V03 |
| LL-FX03 | LL-FX03/transparent-stamps; separate named cells | LL-V14; LL-V01/LL-V03 |
| LL-FX04 | LL-FX04/transparent-stamps; separate named cells | LL-V14; LL-V03/LL-V04/LL-V05 |
| LL-FX05 | LL-FX05/transparent-stamps; separate named cells | LL-V14; LL-V03/LL-V04/LL-V05 |
| LL-FX06 | LL-FX06/transparent-stamps; separate named cells | LL-V14; LL-V03/LL-V04/LL-V05 |
| LL-FX07 | LL-FX07/transparent-stamps; separate named cells | LL-V14; LL-V06/LL-V07/LL-V12 |
| LL-FX08 | LL-FX08/transparent-stamps; separate named cells | LL-V14; LL-V06/LL-V07/LL-V12 |
| LL-FX09 | LL-FX09/transparent-stamps; separate named cells | LL-V14; LL-V06/LL-V07/LL-V12 |
| LL-FX10 | LL-FX10/transparent-stamps; separate named cells | LL-V14; LL-V06/LL-V07/LL-V12 |
| LL-FX11 | LL-FX11/transparent-stamps; separate named cells | LL-V14; LL-V06/LL-V07/LL-V12 |
| LL-FX12 | LL-FX12/transparent-stamps; separate named cells | LL-V14; LL-V06/LL-V07/LL-V12 |
| LL-S01 | LL-S01/isolated-take; separate stems where named | LL-V01 idle; LL-M01 |
| LL-S02 | LL-S02/isolated-take; separate stems where named | LL-V01/LL-V02 drive; LL-M02 |
| LL-S03 | LL-S03/v1..v3; separate stems where named | LL-V01 dash; LL-M03 |
| LL-S04 | LL-S04/isolated-take; separate stems where named | LL-V01/LL-V03 hook/tether; LL-M04–M06 |
| LL-S05 | LL-S05/isolated-take; separate stems where named | LL-V01/LL-V03 hook/tether; LL-M04–M06 |
| LL-S06 | LL-S06/isolated-take; separate stems where named | LL-V01/LL-V03 hook/tether; LL-M04–M06 |
| LL-S07 | LL-S07/isolated-take; separate stems where named | LL-V01/LL-V03 hook/tether; LL-M04–M06 |
| LL-S08 | LL-S08/isolated-take; separate stems where named | LL-V01/LL-V03 hook/tether; LL-M04–M06 |
| LL-S09 | LL-S09/v1..v4; separate stems where named | LL-V04 tools; LL-M07 |
| LL-S10 | LL-S10/v1..v3; separate stems where named | LL-V04 tools; LL-M07 |
| LL-S11 | LL-S11/v1..v3; separate stems where named | LL-V04 tools; LL-M07 |
| LL-S12 | LL-S12/isolated-take; separate stems where named | LL-V04 tools; LL-M07 |
| LL-S13 | LL-S13/v1..v3; separate stems where named | LL-V04 tools; LL-M07 |
| LL-S14 | LL-S14/isolated-take; separate stems where named | LL-V04 tools; LL-M07 |
| LL-S15 | LL-S15/isolated-take; separate stems where named | LL-V05 devices; LL-M08/M09 |
| LL-S16 | LL-S16/v1..v3; separate stems where named | LL-V05 devices; LL-M08/M09 |
| LL-S17 | LL-S17/metal/wet/ceramic-v1..v3; separate stems where named | LL-V05 devices; LL-M08/M09 |
| LL-S18 | LL-S18/isolated-take; separate stems where named | LL-V06/LL-V07 machines; LL-M10–M13 |
| LL-S19 | LL-S19/isolated-take; separate stems where named | LL-V06/LL-V07 machines; LL-M10–M13 |
| LL-S20 | LL-S20/isolated-take; separate stems where named | LL-V06/LL-V07 machines; LL-M10–M13 |
| LL-S21 | LL-S21/isolated-take; separate stems where named | LL-V06/LL-V07 machines; LL-M10–M13 |
| LL-S22 | LL-S22/isolated-take; separate stems where named | LL-V06/LL-V07 machines; LL-M10–M13 |
| LL-S23 | LL-S23/isolated-take; separate stems where named | LL-V06/LL-V07 machines; LL-M10–M13 |
| LL-S24 | LL-S24/v1..v4; separate stems where named | LL-V06 disable; LL-M14 |
| LL-S25 | LL-S25/isolated-take; separate stems where named | LL-V01 defeat; LL-M14 |
| LL-S26 | LL-S26/isolated-take; separate stems where named | LL-V03/LL-V12 extraction; LL-M15 |
| LL-S27 | LL-S27/isolated-take; separate stems where named | LL-V16 ending; LL-M15 |
| LL-S28 | LL-S28/isolated-take; separate stems where named | LL-V13/UI02/UI05; LL-M16 |
| LL-S29 | LL-S29/isolated-take; separate stems where named | LL-V08–LL-V12 district beds; quiet Workshop |
| LL-MU1 | LL-MU1/Power-Left; 16 bars + tail | Approved palette and quiet Workshop; no vocals. |
| LL-MU2 | LL-MU2/Foundry; Canal; Signal; Ash; Crown — intro/base/pressure/extraction each 16 bars | Approved LL-V08–LL-V12; one tonal variation per district. |
| LL-MU3 | LL-MU3/Long-Haul; rest-layer; aligned 108 BPM | Approved Survival route grammar; LL-V08–LL-V12. |
| LL-MU4 | LL-MU4/All-Lights; 16 bars + resolution | Approved LL-V16 ending and LL-MU1 motif; credits only. |
| UI01 | UI01/registered-plates-and-named-pieces | LL-V13 trim; native text/focus stays separate |
| UI02 | UI02/registered-plates-and-named-pieces | LL-V13/UI01; native modal layout |
| UI03 | UI03/registered-plates-and-named-pieces | LL-V13/UI01; native switches |
| UI04 | UI04/registered-plates-and-named-pieces | LL-V13/UI01; native toast text |
| UI05 | UI05/registered-plates-and-named-pieces | LL-V13 currency/Trust; native receipt text |
| UI06 | UI06/registered-plates-and-named-pieces | LL-V13/UI02; native loading/ad state |
| UI07 | UI07/registered-plates-and-named-pieces | LL-V13/UI01/UI02; native map/workshop labels |
| UI-S01 | UI-S01/v1/v2 | UI01–UI07 approved plates; native semantic labels. |
| UI-S02 | UI-S02/isolated-take | UI01–UI07 approved plates; native semantic labels. |
| UI-S03 | UI-S03/isolated-take | UI01–UI07 approved plates; native semantic labels. |
| UI-S04 | UI-S04/isolated-take | UI01–UI07 approved plates; native semantic labels. |
| UI-S05 | UI-S05/isolated-take | UI01–UI07 approved plates; native semantic labels. |
| UI-S06 | UI-S06/begin/end | UI01–UI07 approved plates; native semantic labels. |

## Full numbered production briefs (copy with the master)


Companion to [01 — design](01%20-%20Game%20Design%20and%20Campaign.md) and [03 — engineering](03%20-%20Implementation%20QA%20and%20Launch.md). This sheet is the production and import brief. Scope is all five districts, all vehicles, machinery, abilities and modes at launch. Use the Google Flow master prompt plus the individually numbered commands as one pasteable generation package. Keep each numbered row as a distinct output group and each named slip or pose as a separately registered slice.

## Master visual prompt

> Original top-down 2D game assets for Last Light Salvage. A deserted industrial city is being brought back online by small salvage rigs. Paint worn graphite and dull copper with teal work lamps and warm amber warnings. Add pastel flooded blues, charcoal ash and deep violet where a district requests it. Solve silhouette first. Art must be legible when a rig occupies 44 screen pixels. Camera orthographic straight overhead, 90° down, no tilted perspective, cast shadows, floor texture baked into actors, depth-crossing terrain sides, fake perspective, text, logos or franchise imagery. Canonical front is screen-up, rear is screen-down. Soft light from the world upper left with neutral local lighting on rotating objects. Export each part transparent or on a clean flat removable matte. Texture should distinguish rust, grille, rubber, glass and wiring without filling the silhouette with scratch noise. Use original mechanical designs and avoid facial caricatures. Produce separate outputs by ID and show pivot guides only in alignment sheets.

Generate LL-V01 first. Exact neutral rig cell 512×512, centre (256,256), nose-up. Wren visible hull 266×385 px; rear socket standard centre (256,442), front muzzle template (256,86), articulated mounts centred (256,185), (178,258), (334,258). Use a game-world neutral contact radius 0.55 m from File 01 and Atlas 0.68 m. Camera never rotates the whole world. Radial rotation of strictly overhead neutral parts is safe. For a bespoke visible gesture where rotation changes baked asymmetry or shadow, regenerate signed views N/NE/E/SE/S/SW/W/NW at 45° increments rather than mirroring wires or labels. Reuse all rigs’ articulation sockets across scenes. Tether start/end points attach to collision bodies on the simulation tick. Service and defeat swaps use named overlays centred on the same anchors.

## Copy-ready Google Flow visual briefs and output manifest

Append each row to the master prompt. Deliver minimum 1024 px long edge for actors and props, 1536–2048 px for area texture, 384 px per icon, separate guides. Store controlled variants per part, 12 px padding. Material colour variants for districts use only the swatches defined here.

| ID | Flow generation brief and individual outputs |
|---|---|
| LL-V01 Wren and calibration | Generate a compact squat salvage rover with two forward brushes, teal rear power port, full turn view from directly above with N, E, S, W. Separate chassis, left/right wheel pods, front bumper, independent tool mount, hook latch, teal lamp, glass panes, operator light panel and a rub-on scratched state. Export a clean dropped shadow stamp separately. |
| LL-V02 Other rigs | Generate separate Dart, Relay and Atlas plates registered to LL-V01. Dart narrow pointed fenders and swept front, Relay rounded lanterns and double copper coils, Atlas wide riveted deck and parallel rails. Each includes the same separable body and pods, mounts, hook, lamps, damage plates and eight status indicators off/on in matching cells. Atlas hatch can open upward in the screen plane as a separate slice. |
| LL-V03 Cargo and sockets | Directly overhead batteries of three target weights, slate shell and teal handles, distinct number-free slot silhouettes. Separate neutral casing, discharged state/window, active ring, broken plate, tether couplers, thin taut segments and loose textured cable, angled link knots, lift sockets, twin sockets, mobile relay socket and optional spare marker. Guides identify rear centre, battery front centre and connector origin. |
| LL-V04 Tools | Above-view art aligned on centred kit mount and front exit guide. Generate Riveter compact paired bore, Pulse Cutter half-fan ceramic plate, Bolt Driver long dark slot, Arc Tap curved prongs, Foam Lance padded nozzle, Hammer Coil flat copper hammer. Outputs each solid base, separate animated axis/heat/aperture plate, short visible charge accent, recoil guide and square display icon. |
| LL-V05 Devices and modules | Generate Sweep Drone arms/rotors, Guard Ring four separate arc plates, Arc Sentry round body and elevated emitter, Beacon Lance tapered strip, Decoy Cell amber disc. Icons for Tether Guide, Hull Plating, Compact Axle, Field Capacitor and Recycler, separate grade badges as blank UI frames. Use cool charge colours and patterned fallback on disabled plates. |
| LL-V06 Small machines | Generate Sweeper with split roller, Snapjaw with two hinged triangular jaws, Rivet Sentry with rotating bore, Haul Jack with articulating rear crank and fork, Beacon Moth with two fan plates, Dock Warden with four distinct hinge plates and exposed centre. Each directly overhead north neutral, open or firing pose reference and disabled/scrap without gore. Separate shells, joint parts and warning light states. 8-direction references only where a gesture requires them. |
| LL-V07 Signature machines | Generate full art, segmented weak-point plate, movement plate and core for Stamp Press, Floodgate Engine, Relay Crown (three coils), Boiler Keeper (two pressure panels), Grid Keeper (three separable stage lamps). Form reads top-down, separate floor stamping shadow, valve, warning lanes/motes and shutdown cap. Provide registered closed/open/disabled for every named machine. |
| LL-V08 Foundry Yard | Dull amber factory panels with clean grout lines, powder concrete, meaningful alley width. Separate modular pillars, narrow/wide gate, pump mounts, old press arm, crane and side pocket objects. Supply 256 px tile modules, edge variants and a diffuse grunge stamp per material. |
| LL-V09 Canal Works | Silver blue canal, wet flanking brick and drain plate distinguishable from water. Tiles with channel fill, dry top, parallel walkway, draw gates, valve housing, pumps, tank, small railing and causeway edges. Separate water beads and surface ripples. |
| LL-V10 Signal Ward | Deep graphite platforms under soft ultraviolet relay lighting. Signal towers parts, antennae, grounded neutral floor, copper belt trench, marked relay sockets, and repeatable high contrast warning plates for darkness. |
| LL-V11 Ash Depot | Matched charcoal asphalt, rust ash marker, rail textures, wood planks, service pad, siding wall, pressure grate and paired shutters. Separate ambient soot stamps; never make dark machines disappear on the background. |
| LL-V12 Central Crown | Deep midnight blue service plates with pale edge light and split distribution paths. Crown floor modules, entrance, transforming lane power gates, grid plinth, capture portal, city patches in off/on pairs and route pylons. |
| LL-V13 Consumables and HUD | Separate five component forms bearing, relay, casing, coolant, condenser plus legendary core, scrap, salvage markers, Trust icon, life, dash, power, tether, extraction and settings/gate icons. Set on dark and light contrast proof. UI nine-patch trim, plates hover/focus/pressed/disabled, three workbench slot plate states and locked map tile. 192 px square individual icons, no text. |
| LL-V14 Effects stamps | Generate 8 dust scuffs, 8 steel sparks, 8 copper flecks, 8 short muzzle pulse cells, six cyan arcs, four mist pools, six shield sectors, six thin circular expansion edges, six neutral explosion bursts with hard silhouettes, six light-off waveform footprints, six ash streaks. Transparent, no filled white discs behind actors, no flashing large white fills. |
| LL-V15 Cover ingredients | Original Wren pulling two lit batteries across a rain-slick city street with one approaching machine. Clear triangle arrangement, teal socket near front subject, amber warning lane on one edge. Angle top-down with slight authored cover depth permitted. Separate 16:9, 2:3 and square compositions with quiet title area, no baked text. |
| LL-V16 End sequence and maps | Five overhead, matched-layout district map tiles in before/after lighting states, with markers as separate layers. Export five illuminated district panorama cards and Central Crown world relight plate, same horizon and lights registered. No text, logo, or video promise of features absent from gameplay. |

## Animation and phase specifications

One canonical simulation event controls each contact, projectile, power activation, warning and payout. Author rough pose proof at 12 fps, aim important events to their 60 Hz tick, express the rest through localized transforms and transparent cells. Use integer ms timelines below. `zero` is event time. Hit reactions interrupt idles, while an actual gameplay invulnerability duration never derives from an animation clip. Dash does not allow animation to bypass walls. Camera world orientation remains fixed.

| ID | Motion and trigger | VFX / audio |
|---|---|---|
| LL-M01 Rig idle | Tool pivots idly 2° over 1.8 s, pods settle to noise under 1 px, lower lamp intensity only 8% between cycle endpoints. Entire profile stays readable. | LL-S01 loop. |
| LL-M02 Move, steer, brake | Drive rotates toward input over design response time; front tool catches up 70 ms later, pods rotate after chassis 40 ms, brake holds 0–120 ms then neutral. Atlas exaggerates rear follow-through by 3°. Left/right sidesteps show true movement vectors. | LL-S02 motor load and LL-FX01. |
| LL-M03 Dash | 0 ms compress pods 5%, forward shift starts from physics. 30 ms outrun two restrained ghost stamps, 130 ms trail decays, 190 ms destroy impulse, 270 ms settle. Cancel forward visual thrust at obstacle tick. | LL-S03 and LL-FX02. |
| LL-M04 Hook attempt | Hook rotates toward valid nearest socket during 80 ms prep after accepted action. Link appears at accepted simulation tick. 120 ms connector latch overlay. Invalid attempt moves 2 px and recovers 130 ms with `Too far` feedback. | LL-S04 or S05. FX03 at socket only. |
| LL-M05 Slack to load | Loose link is a short catenary curve. At 85% length the tail catches up over 120 ms; at 98% it follows the true constraint. Show battery body angular inertia at turns, and sparks only from actual scrape. | LL-S06 and FX03. |
| LL-M06 Strain, emergency drop and manual drop | At sustained 250 ms warning rings link ends with stripe. At simulation drop, swing free end 12° over 110 ms, retraces to spool over 240 ms. Cargo stays at its physics location. Pause freezes strain clock. Drop button hold shows 180 ms capacitive fill. | LL-S07 warning, S08 release. FX04. |
| LL-M07 Tool firing | Swivel aim to selected target, then for 0–45 ms draw moving plate and accurate muzzle point. Riveter 4 px recoil at 30 ms settle by 120 ms; Bolt Driver 8 px same timing but 180 ms settle; Pulse Cutter uses 2 px arc recoil; Arc Tap and Foam Lance use a 3 px cap; Hammer Coil 7 px slow swing. Target swap during recoil blends from present pose. | LL-S09 through S14, FX05 family. |
| LL-M08 Powered device | Inactive plates remain muted with slash. Upon actual power raise lamp and device silhouette over 220 ms. On loss, lower power lamp in 140 ms and remove effect according to device rule. Guard rings rotate at 12°/s when stable; display local hit sector flash for 90 ms. Drone arms settle in 150 ms. | LL-S15, S16, LL-FX06. |
| LL-M09 Projectile hit and hull recovery | Align directional spark to impact normal. Recoil hull up to 5° and 3 px display translation over 55 ms then return by 190 ms. Player invulnerability uses subtle patterned rim and limited pulsing; keeps chassis body visible. | LL-S17 materials, LL-FX07. |
| LL-M10 Sweeper / Snapjaw | Sweeper raises brush from 0 to 15° over its last 180 ms of wind-up then sweeps 90° over 0.32 s. Snapjaw brings jaws from 40° open to clamped at 0.68 s, then charges along the captured lane. Both settle 220 ms after attack. | LL-S18, FX08 edge lane. |
| LL-M11 Rivet Sentry / Haul Jack | Sentry turns, lane projected over full 0.56 s then tube punches back 7 px. Haul Jack gears whirr for 0.7 s with advancing crank arrow. Reel visibly connects to cargo when latching, separate from player tether. Drop or interruption snaps enemy hook toward Jack in 180 ms. | LL-S19, S20, FX08/04. |
| LL-M12 Beacon Moth / Dock Warden | Moth's plates converge during its 0.9 s telegraph, then open centrifugally over 160 ms. Warden raises closed shoulders across 1.2 s, drops on hit tick, opens plate at 150 ms after impact, exposes core 1.4 s, closes over 170 ms during remainder. | LL-S21, S22, FX08/09. |
| LL-M13 Signature machine attack | The named boss timings in File 01 are authoritative. On attack start use widening striped area from actual collision extent. Stamp piston drops at 750 ms; Floodgate plates during the 1200 ms cycle; Relay phase windows update on real node event; Boiler vents sweep sideways; Grid Keeper applies lighting route change only when the match state changes. Every phase swap visibly settles then begins next warning. | LL-S23 set, FX08/09; danger cues audible over loops. |
| LL-M14 Defeat, stagger and scrap | Ordinary machine stagger rotates hull up to 9° for 90 ms, arm offsets lag by 40 ms, recover 220 ms. Disable pose closes or separates the relevant plate; 4–8 controlled fragments then settle by 430 ms, no violent imagery. Player defeat decelerates onscreen, cuts power, transitions to Results after a 420 ms visual handoff. | LL-S24/25, FX10. |
| LL-M15 Extraction and outcome | 3 s ring fills linearly, additional 1 px outer tick fills by segment. An interrupt visibly retracts the ring over 170 ms. On settled success change sockets from neutral to solid teal at +80 ms; rig locks safely and sheet appears by +400 ms, controls remain gated. Fade lights in ending across five authored shots, each 0.7–1.0 s. | LL-S26 start/cancel/complete, S27 ending signal, FX11/12. |
| LL-M16 Workshop, objective, and pause | Equipping slides one attachment from 8 px in 150 ms to true mount. Status tray changes bullet first, then places toast for 2.4 s. New map marker gently raises 4 px over 160 ms, selection focus independent of camera. Follow shared UI below. | LL-S28 and shared UI cues. |

### Prompt for pose sheets and motion studies

> Use the approved Google Flow neutral artwork as reference. Show the exact named object and version from the motion record. Use the same camera axis, scale, lighting, canvas, root, sockets and frame alignment in every output. Create separate neutral, anticipation, action/contact, overshoot and recovered cells as applicable, in that order. At each specified timestamp match the specified local rotation, displacement, bend or compression. Put the joint markers and timestamps in a separate review reference. Keep each production cell clean, without text, arrow guides, atmospheric effects or shadows that merge it with another part. Preserve the silhouette and show static attachment points through the movement. Provide the original settled pose wherever the sequence loops. If generating a video reference, keep the camera fixed and do not blend limbs, props or frame positions.

Generate only distinct authored poses or effects. In the game use registered transforms and interpolation for fractional poses and loops. Translate at the fixed-step event tick, then play the per-record offsets. Never schedule contact, payouts, strikes, bites or escape from generated video frames. Capture one actual keyframe strip per motion ID in-engine and repeat it when pause, interruption, input cancel or viewport resize overlaps the motion.

### Registration checks at the start and end of an action

Tool barrel recoil starts after the gameplay muzzle event and shares its muzzle point. Cable, cargo shadow and charge ring remain independent layers; never relocate the cargo to match a decorative pose. In an interrupted attack, remove the damage area at the simulation cancel and release the tell with a 90 ms opacity decay. Tool-hit sparks use the actual collision normal even during camera interpolation. Gate success and defeat both settle into a scene the player can recognize in a static reduced-motion frame. On frame drops keep all declared warning intervals readable from the next visible tick.

## VFX records and budgets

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
| LL-FX09 | Warden/boss wave uses 2–3 thin edges, 300 ms on committed wave. Keep bright halo inside accepted boundary and player silhouette uncrowded. |
| LL-FX10 | Defeat uses 4–8 scrap bodies or light flecks, 430–650 ms. Keep max 30 scraps; remove oldest effects rather than core telegraphs. |
| LL-FX11 | Gate ring light progress is from active extraction timer. On success a thin teal flare 450 ms at gate and no repeated effect on reload. |
| LL-FX12 | Region relight uses broad low opacity gradients and steady warm objects rather than flashing. Results accent ≤8 flecks and ≤450 ms. |

## Sound prompts and cue sheet

Combine each row with the common Flow audio capture brief below. Separate transient from ambience. Volumes are dB offsets on the SFX bus. Use the pre-event pose marker and true gameplay tick to distinguish warnings from hits and payout.

| ID / trigger | Flow sound prompt | Timing, channels and priority |
|---|---|---|
| LL-S01 idle | Tiny electric motor hum with a quiet cyclical gear texture, original, neutral pitch. | 6 s loop, −22 dB, in arena. |
| LL-S02 drive/load | Three smooth electric motor takes, idle, loaded and high current, include restrained tread grit separately. | 7 s each; load blend by 150 ms, −18 to −12 dB. |
| LL-S03 dash | Short compressed electromechanical burst followed by a controlled airy fall. | 0.24 s, v3, −10 dB, Dash onset. |
| LL-S04 hook success | Contact magnet thunk then dry metal latch in two stems with no other machinery. | .10 s thunk then .12 latch, −11 dB. |
| LL-S05 hook invalid | Quiet hollow click with spring tail, shorter and lower than success. | 0.15 s, −18 dB, 400 ms gap. |
| LL-S06 tether load and scrape | Taut small cable twang, then separate gravel drag, wet scrape and rail scrape beds, no big clank. | Twang .23 s; beds 4 s loop, −18 to −13 dB, fade on speed. |
| LL-S07 strain warning | Repeating dry three-pip pitch with short gap, compact audible cue under motor. | 0.45 s, −10 dB, once per strain window. |
| LL-S08 release | Spring retract to a light metallic finish; second more forceful snap for overload. | 0.24 s, −13/−9 dB. |
| LL-S09 Riveter | Compact pneumatic shop driver pop with two light dry transients, no real firearm sound. | 0.14 s, v4, −11 dB. |
| LL-S10 Pulse Cutter | Soft oscillating ceramic slice and a faint shutoff click. | .13 s, v3, −15 dB, emphasis on first and every third pulse. |
| LL-S11 Bolt Driver | Short forceful metal-on-metal tool thunk with warm dull tail. | 0.23 s, v3, −10 dB. |
| LL-S12 Arc Tap | Bright short electricity tick and thinner secondary contact, physically dry. | .17 s primary/.10 s chain, −13/−15 dB. |
| LL-S13 Foam Lance | Short pressure spray with damp ending, separately wet metal tap. | 0.35 s, v3, −15 dB. |
| LL-S14 Hammer Coil | Deep coil charge rising then contained dull ping, no explosion. | 0.37 s, −11 dB, separate strike onset at event. |
| LL-S15 device state | Warm rising power-up and distinct quiet descending off tone, isolated. Additional small drone servo, sentry zap, lance ring and soft decoy ping in four clips. | State clip once at transition, 0.2–0.4 s, −15 dB. Device voices −16 dB cap two. |
| LL-S16 Guard Ring hit | Tight glassy tick with damp metallic tail, lower pitch for third hit shutdown. | 0.18 s, v3, −12 dB. |
| LL-S17 material hit | Three separated material groups, metal plate, wet tile, and cracked ceramic. Avoid fleshy impacts. | .15–.28 s, v3 each, −12 dB max 3 at once. |
| LL-S18 Sweeper / Snapjaw warning | Sweeper brush winds up in short rotary rasp. Snapjaw hinge opens and claps twice, separate short and rush takes. | .35/.68 s, −10 dB, warning priority. |
| LL-S19 Sentry warning/fire | Narrow rising tracking tick and separately timed rivet squeak release. | .56/.15 s, −11 dB. |
| LL-S20 Haul Jack | Ratcheting crank winding, cable grab, then strained rolling gears as separate clips. | .70 s wind-up, .18 s grab, 5 s low loop −19 dB. |
| LL-S21 Beacon Moth | Airy whine changes pitch as two fans cross, separate pulse hit. | .9 s telegraph / .2 s hit, −10/−13 dB. |
| LL-S22 Dock Warden | Three servo-lift knocks and dense damp plate impact, separate open plate hiss. | 1.2 s build/.28 hit/.21 exposed, −9 dB. |
| LL-S23 signature attacks | Five distinct isolated cues: iron press piston, flooded valve turn, harmonic relay fan, muffled vent, deep power lattice tone. Each has warning and impact deliverable. | Scale durations to defined wind-up with short tails, −8 dB, never overlap competing important warning. |
| LL-S24 stagger and disable | Cracked bearing drag then muted shell slide, separate isolated broken shell rattle. | .18/.42 s, v4, −15 dB cap two nearby. |
| LL-S25 rig defeat | Quiet descending plate buzz then heavy damping scrape, original, restrained. | .5 s, once; reduce field bus by 6 dB. |
| LL-S26 extraction | Separate gate arm, soft pulse tick, interrupted buzz and completed three-pip reward with gentle tail. | .2 s start, quiet tick each full second, .24 cancel, .65 settle once. |
| LL-S27 restored network | Three staggered distant substations energizing, restrained ascending harmonic ending. | 1.3 s per stage or one held sequence, lower music duck by 2 dB. |
| LL-S28 workshop | Cosmetic hull tap and slot latch, separate one-time scrap claim clink. | .18/.2 s, −15 dB, transaction-linked. |
| LL-S29 district beds | Six isolated beds: quiet Foundry belts, Canal sluice, Signal relay hum, Ash rail wind, Crown electrical air, quiet dry Workshop. No recognizable voice or music. | 12 s each, intro tail separate, around −25 dB; crossfade 700 ms. |

| Music ID | Flow music request | Play and mix |
|---|---|---|
| LL-MU1 Power Left | Original restrained analogue-style drone, slowly struck industrial plates, repeating soft four-tone motif, 76 BPM, 16 bars plus tail. | Home, Workshop and reading menus, −23 LUFS. |
| LL-MU2 District Current | Sparse 96 BPM texture, soft low pulse, dulled copper and tuned glass layers. Export aligned intro, exploration base, pressure percussion and extraction layer, each 16 bars. Make one tonal variation per district. | Keep layers in time through phase flips. Crossfade on nearest beat, exit stinger only on settled extraction. |
| LL-MU3 Long Haul | 108 BPM pressure pulse for Survival, airy grace on every 8 bars, original simple motif, separate quieter rest layer. | Safe windows duck by 3 dB, keep play marker on resumed waves. |
| LL-MU4 All Lights | 76 BPM machine theme reprises as clean warm layers, 16 bars and gentle resolution, no vocals. | Credits and ending only. Return to home theme after tail. |

## Preview direction

Start on matching cover briefly. In the first 2 s, show the rig hooking exactly one bright battery and a weapon waking up. Then show two batteries making a route narrower, a telegraphed dodge using the open exit, and extraction with the same cargo. An alternate quick third shot can show restored district light framed with real results. The portrait crop tracks the socket and rig together, then moves toward the exit. Do not add borders or fake attacks. Capped at roughly 16 seconds silent per clip within the official sizing rules. Match actual stage readability at listing scale.

## Submit the complete package to Google Flow

Copy the master visual prompt and all numbered visual, motion, VFX, SFX, music and shared UI briefs into one production request per game. Each numbered brief asks for its own distinct output under that ID. Do not merge unrelated assets into a flattened scene or join unrelated SFX into one mixed track. Keep the complete request as the master. Use the agreed neutral reference as an ingredient for all matching outputs. If a Flow generation mode requires separate runs for image, video or sound, retain the same master prompt, references and IDs and submit just those rows to the appropriate mode. Keep all approved material in the same project.

## Common Google Flow audio capture and export

> Generate this requested cue in Google Flow as one isolated audio event or continuous ambience take. If using an audio-capable video generation mode, a neutral non-identifiable workspace or view of the described fictional object is sufficient for the incidental picture. The audio is the deliverable. Start after a short silence to preserve the transient. Keep unrelated voices, words, music, extra effects, background room noise, echo and abrupt edits out. This is original game audio. Treat each alternate requested instrument or action as a separate take and leave generous spacing. Match approved references from this game and do not copy recognisable commercial recordings.

Music uses Google Flow Music where available for original instrumental stems. Use Flow with audio-capable generation for sound effects and ambience. Availability and successful audio export can differ by model and account, so generate and export one short required cue plus one short instrumental before producing a bank, and inspect the resulting tracks. Audio capability is a production dependency. If genuinely unavailable, return an exact list of blocked cues or stems and their copy-ready Flow prompts to the owner. Use temporary silence for local engineering. The full game release requires its approved audio and generated art. Keep original Flow output files, generation IDs, prompt text, reference rights and processing provenance under `source-assets/` outside the uploaded bundle. Verify distribution rights and any necessary attributions under the applicable terms. Keep all actual asset sources from Google Flow per owner instruction. Post-processing may clean, crop, key, animate transforms, layer, splice, downmix, loop and encode approved outputs. No runtime- or hand-drawn substitute art for a missing production sprite. [Google Flow creation and reference support](https://support.google.com/flow/answer/16353334) · [Google Flow Music help](https://support.google.com/flow/)

- Chop the first clean transient without cutting its attack, leave 2–5 ms leading padding, and remove non-game external noise. Archive 48 kHz WAV. Export short SFX mono Ogg Opus/MP3 fallback, music and atmosphere stereo or mono by design, loaded per region. Use actual test browser decode to choose compatible codecs. Gear variations should differ in texture/weight with attack recognizable. Do not use hard panning for critical sounds. Audio buses are `master`, `music`, `ambience`, `sfx`, and `ui`; settings expose Music, Sound and Master mute. Send volume ramps of 20–80 ms when changing mute state. Preserve exact requested volume while ad, tab or host mute overlaps. Suspend or fade nonessential loops in hidden tabs; resume only after the game becomes usable and the browser allows it. First input may unlock the audio context independently from the game action. Targets include master peak below −1 dBTP, keep high-risk cue bed ~4–6 dB above ambient at event, music normally −23 to −20 LUFS integrated, and at least 6 dB of uncompressed pre-limiter transient headroom on heavy scenes. Verify against actual speakers on a mid-range Android handset at 30%, 70%, and muted. Default caps 20 total active voices, 4 beds, 3 critical hits, 2 UI and 4 transient voices in the same physical region. Evict a quiet oldest non-critical voice first.
- Set loops on matching waveform crossings with 50–160 ms fades or edited bar boundaries. Prefer fixed-tempo seams and concurrent layer stems with the same downbeat. Transition load state in fades or beat boundaries, never restart a looping cue on every keyframe or sound update. Each audible event uses the stable simulation or UI event ID. Resolve all priorities explicitly. Objective/escape warnings outrank effects, feedback outranks optional polish, and duplicate events never stack a score or credit. On pause preserve phase logically; resume from an acceptable phase or next beat. On actual `adStarted`, mute bus, keep user mute unchanged, and stop active play. Error before a started ad unwinds without a music stutter. Exports intended for platform preview video are always silent, regardless of game recording gain.

## Shared UI art, animation, and cue bank

These rows are part of the Google Flow request package too. Draw same-style variants to match the approved game's named UI plate and icon prompts. Layout, text, focus and readable shape indicators remain native UI drawing using the art as underlying sprites. Use vetted system fonts and straightforward semantic labels. Default timings apply when a named game motion record does not override them. All holds and decays are subordinate to gameplay/deduplication. `Reduced Motion` keeps an instant state change and important text or a short opacity fade only.

| Group | Flow prompt and runtime timing |
|---|---|
| UI01 Focus, hover, press | Generate clean base and embossed pressed UI plates, distinct patterned keyboard focus/selected trim and disabled fill. Pointer hover 100 ms to 6% luminance lift. Keyboard focus is immediate, 2 CSS px or thicker in DPI 1. Press depresses 2 px over 55 ms then settles 90 ms. Show disabled without moving control or play an action. |
| UI02 Menu and modal | Generate registered nine-slice corners, matte backing, two widths of separators, large close icon and informational alert mark with no text. Game Home, map and gear transition opacity 130 ms with maximum 5 px movement. Modal backdrop appears immediately, card reveals in 140 ms after game input is blocked. Close over 115 ms, then restore focus. Position within stage safe area and scroll modal content if buttons risk cropping. |
| UI03 Toggle, switch and indicator | Generate off/on plate, no-fill icon and fill version, three thin ring segments plus patterned marks. Toggle thumb slides 90 ms, confirm only after state changed. Critical warnings use shape and readable caption; no more than one flash event per change. Sliders move with input and keep control owner during drag. |
| UI04 Toasts, errors, and locks | Generate narrow dark notification plate with light accent, outlined warning triangle and simple lock/currency glyph. Toast pops up 4 px over 120 ms, stays 2400 ms, fades 150 ms, queue three only. Tutorial hints can be explicitly dismissed and accept game inputs only in allowed regions. Locked state describes the real prerequisite. Errors stay readable and never block retry. |
| UI05 Results and currency | Generate award halo and ledger panel without text, stackable horizontal medal tokens, three tiers and neutral. Result appears after save settles, still navigable while counts animate. Credit total ticks to committed value over 280 ms, reduced motion shows final immediately. Empty states use a neutral icon and one explanatory sentence. |
| UI06 Loading, pause, and ad state | Generate a single neutral world motif in eight evenly rotated cells, tiny pause badge and simple optional reward video glyph. Low-motion loading uses steady labelled progress. Paused HUD is readable and opaque enough to cover action. Ad wait indicator appears while game state blocked. Restore the exact previous screen when settling. No spinner blocks the advertising iframe. |
| UI07 Workshop/map/media variations | Generate tab tails, sign starts/ends, 3 reusable hover hints, simple warning and success marker footprints. Chips, maps, shop and journals use icon plus title. Buttons sit in their intended order at any viewport. Decorative elements behind click targets always remain noninteractive. |

| Cue ID | Flow sound prompt | Use, length and mix |
|---|---|---|
| UI-S01 | Gentle dry key tap on a soft pad, two variants and no room tail. | Select/tap for a real screen or toggle, 0.08–0.12 s, −18 dB, no hover repeat. |
| UI-S02 | Quiet lower tap with a short dry paper-like finish. | Back, dismiss or ability cancel, 0.1 s, −19 dB. |
| UI-S03 | Round soft one-note neutral confirmation, distinct from reward. | Safe setting commit, equip confirmation, 0.2 s, −17 dB. |
| UI-S04 | Short subdued solid double knock. | Deliberate input rejected or locked, 0.22 s, −20 dB, 400 ms gap. |
| UI-S05 | A compact original two-tone achievement accent with soft tail. | One real unlock/receipt, 0.5 s, −14 dB; chapter theme can supersede it. |
| UI-S06 | Very restrained beginning and ending swishes, in separate takes. | Non-modal UI reveal or exit, 0.12–0.18 s, −23 dB, optional when other action cue is already present. |

### Rewarded result presentation

Use the existing scrap and named component icons. The result shows `Extraction paid` and a separate `Workshop salvage bonus` line with **Watch ad · Get +139 scrap and 1 Coolant** in the LL15 reference capture. When linked to Foam Lance, show its real price and component progress. Wrap the button label without clipping. After saving, count up just the scrap; reveal the new component count on the same commit. Play UI-S05 once for the bundle with no extraction replay.

**Google Flow layout prompt.** Use this title's approved UI02 and UI05 plates, currency icon and UI06 video glyph. Show an unobtrusive optional receipt row with a separate settled-earnings row above it and two equivalent action plates below. Identical plate size, fill and edge treatment on both actions. Keep the small video icon legible at phone size. No text, prices, typography baked into the image, arrows pointing to one action, pulsing treatment, or extra props. Reuse the approved pieces to compose the runtime UI. Use live text to render every amount and button label.

Show only after the base receipt, as a persistent inline line while the result is open. Both actions are present and enabled immediately when the card appears. Use WCAG-visible focus and stable positioning. Put **Continue** first for keyboard focus. Never animate or sound the offer itself to solicit attention. After a saved bonus, use UI05's 280 ms wallet update and the exact committed reward caption. Reduced Motion shows final numbers immediately. Dismissal has no penalty, leaves base earnings on screen and never repeats the offer. If a requested ad cannot run, replace its action with noninteractive `Ad unavailable` status in the same slot for the rest of that result; keep Continue active. Basic has no ad row, button or empty placeholder.

### Full-only ad experiment states
The workshop-order card can show `Foam Lance · 450 scrap · 2 Coolant` with live quantities and `Watch ad · Get +120 scrap and 1 Coolant` when those are the real shortfalls. The debrief uses the existing district art and **Continue to Canal Works** after settled extraction. Keep the midgame out of the extraction ring, loot animation and boss ending. A midgame never plays a grant sound.
Reuse the current results UI, team-approved Google Flow plates, video glyph, currency or item icons, and UI06 loading indicator. Keep optional rewarded actions at identical size, font and colour with immediate Continue. The optional reward may animate only after the grant is saved. For a treatment midgame, show the standard settled result first and keep the next-region label readable. A quiet inline `Continue may play a short ad` note can sit beside the ordinary continuation when the boundary is eligible. Freeze background controls while pending. Put focus on the existing wait label and restore it to the true destination or previous result on recovery. No ad art or audio during play. Low-motion and muted paths communicate the same amounts and state. Use File 03 for cohort and timing rules.

## Intake, proof and release checks

Create `asset-manifest.json` entries with `id`, `sourceFlowId`, `approvedVariant`, `usage`, `format`, `pixelSize`, `trimOrigin`, `pivot`, `sockets`, `poses`, `collisionReference`, `audioDuration`, `bus`, `priority`, `loopStart`, `loopEnd`, `loadingTier`, `sha256`, and `releaseStatus` as relevant. Authored runtime faces and sprites are isolated layers so attachment does not look painted onto a base body. Always run test images of neutral stance, extreme turn and interaction with the actual rig before mass generation. Export atlases with 2 px edge bleed and safe padding. Pack separate atlas per region or body family and preserve registration. Review plain contact sheets in a neutral background and in-engine footage at phone viewport scale. A source marked unapproved is excluded from release and returned to Google Flow with the specific failing anchor or shape rather than opening a general re-art pass.

Verify every generated asset and sound used in-game is present once in the manifest, every referenced ID exists, both directional assets retain their expected physical joints, and no extra production-only clips ship. Test effects with Reduced Motion, battery saver, muted audio, hidden tab and ad state. Reject clipped HUD, animation that hides the important contact, distracting full-screen flashes, or a mute setting unexpectedly reset by SDK or ad. Entire media set uses truthful scenes from the release configuration. Each generated visual and audio asset has provenance. Screen-interaction copy and credits come from the design and launch documents, and readable typography remains an accessible interface element. [CrazyGames media guidelines](https://docs.crazygames.com/requirements/game-covers/)
