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
