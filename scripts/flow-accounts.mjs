import { readFile, writeFile } from "node:fs/promises";

const source = (
  await readFile("docs/02 - Google Flow Production.md", "utf8")
).replace(/\r\n/g, "\n");
const lines = source.split("\n");
const visual = source.match(
  /## Master visual prompt\n\n([\s\S]*?)\n\nGenerate LL-V01 first\./,
)?.[1];
if (!visual) throw new Error("Master visual prompt was not found");

function row(id, scope) {
  const found = lines.find(
    (line) => line.startsWith(`| ${id} `) || line.startsWith(`| ${id} |`),
  );
  if (!found) throw new Error(`Missing numbered brief: ${id}`);
  return scope
    ? found.replace(/\|\s*$/, ` **ACCOUNT SCOPE: ${scope}** |`)
    : found;
}
function table(headers, ids) {
  return `${headers}\n|${headers
    .split("|")
    .slice(1, -1)
    .map(() => "---")
    .join(
      "|",
    )}|\n${ids.map((id) => (Array.isArray(id) ? row(id[0], id[1]) : row(id))).join("\n")}`;
}
const visualHeaders = "| ID | Flow generation brief and individual outputs |";
const motionHeaders = "| ID | Motion and trigger | VFX / audio |";
const fxHeaders = "| ID | Exact visual instruction |";
const uiHeaders = "| Group | Flow prompt and runtime timing |";
const audioHeaders =
  "| ID / trigger | Flow sound prompt | Timing, channels and priority |";
const musicHeaders = "| Music ID | Flow music request | Play and mix |";

const common = `## Common visual lock — self-contained, no shared project assumed

${visual}

Reference geometry: Wren neutral cell 512×512, centre (256,256), nose-up; visible hull 266×385 px; rear socket (256,442); front muzzle (256,86); tool mount (256,185); powered mounts (178,258) and (334,258). Wren collision radius 0.55 m; Atlas 0.68 m. Keep the world camera fixed overhead. Preserve separate layers and exact pivots. Do not bake text, guides, logos or franchise imagery into runtime art.

## Credit and transfer rules

- This account has a hard cap of **50 credits**. The owner initially budgeted 1 second per credit; the screenshot showed Omni 1.2 Flash at 360p charging 6 credits for 16 seconds, so use the displayed cost and keep 1 credit/second only as a conservative ceiling. The still-image cost was not supplied: if Flow displays a cost, count it against this account's 50 and report it before bulk generation. Do not assume stills are free.
- Art/VFX are Flow-only. Use still images and registered atlases; do not spend video credits on motion previews, repeated candidates or covers before gameplay art is complete. Related slices from the same ID family may share a still atlas if each named slice remains distinct and separately registered after import.
- Audio is video with embedded audio, not standalone audio. Omni 1.2 Flash supports 3–10 seconds in the owner's screenshot; never request 13 seconds. Use one 10-second clip for a 76 BPM motif, not two clips. Use a static neutral frame when needed; no dialogue, no music under isolated SFX, no commercial samples, and no unrelated room tone. The agent extracts and splits the embedded audio. If a capture is unusable, one targeted retry maximum; then mark it for agent-generated fallback.
- If credits are exhausted, the agent generates remaining audio IDs locally as original audio. This permission does not extend to art or VFX. Preserve IDs and provenance; never claim agent-generated audio came from Flow.
- Keep originals in Flow/private storage. Upload only approved outputs to the chat workspace, one batch at a time: target at most **5 MB per file / 10 MB per batch**. No rejected variants, 4K originals or duplicate exports. For audio, send one MP4 at a time if extraction is needed; the agent removes the temporary raw video after verification.
`;

const montage = `## Core audio capture — 10 seconds, embedded in video

Generate \`LL-AUD-01-sfx-10s.mp4\` as a 10-second video with a static neutral frame and isolated embedded audio. Keep the cue order and silence gaps below. The final runtime files are separate; this is a credit-saving source capture, not a mixed SFX track.

\`\`\`text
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
\`\`\`

If Flow cannot preserve exact timing, retain cue order and provide actual timestamps. Do not overlap cues or add music beneath them.
`;

const account1 = `# Last Light Salvage — Google Flow Account 1 (standalone prompt)

Generate only the Account 1 assignment below. This prompt does not assume access to Account 2, its project, history or references. It is self-contained; no other prompt or project access is required.

${common}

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

${table(visualHeaders, ["LL-V01", "LL-V03", ["LL-V04", "Riveter only; do not generate the other tools."], ["LL-V05", "Sweep Drone and Beacon Lance only; do not generate other devices/modules."], ["LL-V06", "Sweeper only; do not generate the other small machines."], "LL-V08", "LL-V13", "LL-V14"])}

### Motion and VFX IDs

Generate still pose sheets, not videos. Account 1 owns LL-M01–M09, LL-M10 Sweeper slice, LL-M14 player defeat/disable, LL-M15 extraction and LL-M16 Workshop. It owns LL-FX01–08, LL-FX10 and LL-FX11. Do not generate LL-M11–M13, LL-FX09 or LL-FX12; those belong to Account 2.

${table(motionHeaders, ["LL-M01", ["LL-M02", "Wren only; other rigs belong to Account 2 if distinct."], ["LL-M03", "Wren only; other rigs belong to Account 2 if distinct."], "LL-M04", "LL-M05", "LL-M06", ["LL-M07", "Riveter only; remaining tools belong to Account 2."], ["LL-M08", "Sweep Drone and Beacon Lance only; remaining devices belong to Account 2."], "LL-M09", ["LL-M10", "Sweeper only; Snapjaw belongs to Account 2."], ["LL-M14", "Wren and Sweeper core; later machines belong to Account 2 if distinct."], ["LL-M15", "LL01/LL02 extraction ring and result; ending lights belong to Account 2."], "LL-M16"])}

${table(fxHeaders, ["LL-FX01", "LL-FX02", "LL-FX03", "LL-FX04", "LL-FX05", "LL-FX06", "LL-FX07", "LL-FX08", "LL-FX10", "LL-FX11"])}

### UI IDs

Generate UI01–UI07 as underlying plates/icons only. Native text, focus and layout remain separate. No website mockup or baked text.

${table(uiHeaders, ["UI01", "UI02", "UI03", "UI04", "UI05", "UI06", "UI07"])}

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

${montage}

${table(audioHeaders, [["LL-S03", "One take only; agent generates variants if needed."], "LL-S04", "LL-S05", "LL-S07", "LL-S08", ["LL-S09", "One take only; agent generates variants if needed."], ["LL-S15", "Power-up only in the montage; agent handles off/device variants."], ["LL-S17", "Metal hit only; wet/ceramic variants are agent fallback."], ["LL-S18", "Sweeper warning only; Snapjaw is agent fallback."], ["LL-S26", "Extraction settle only; agent handles start/tick/cancel."], ["LL-S29", "Foundry and Workshop only, 6-second captures; agent may extend to 12 seconds."]])}

${table(musicHeaders, [
  [
    "LL-MU1",
    "3-bar 10-second capture plus short tail; agent may extend to 16 bars.",
  ],
  [
    "LL-MU2",
    "Foundry base reference only, 4 bars/10 seconds; agent creates other layers/districts.",
  ],
])}

Unlisted audio IDs are agent fallback after credits are exhausted. Do not generate them in this account.
`;

const account2 = `# Last Light Salvage — Google Flow Account 2 (standalone prompt)

This account has **zero shared project, history or references** with Account 1. Do not assume access to Account 1. This prompt is self-contained. If the owner manually uploads the approved LL-V01 Wren reference file, use it as an optional style/scale reference; if not, use the embedded visual lock below. Do not regenerate Wren unless the owner explicitly asks. Generate only the Account 2 assignment.

${common}

## Account 2 assignment — remaining game art and optional audio

Reference-only Wren (do not generate): compact squat salvage rover with two forward brushes, teal rear power port, separate chassis, wheel pods, bumper, tool mount, hook latch, lamp, glass panes and operator panel. Match the overhead neutral scale and anchors above. If the owner manually uploads the approved LL-V01 reference file, use it; otherwise the embedded description is the reference.

Art priority is higher than audio. If stills cost credits, spend this account on the listed art first. Do not duplicate Account 1 outputs: Wren, cargo, Sweeper, Foundry, Riveter, Sweep Drone, Beacon Lance, gameplay icons, generic effects and UI plates. If Account 1 reports a blocked core ID, generate it here only if the owner explicitly reassigns it.

### Visual IDs

- LL-V02: Dart, Relay and Atlas, full.
- LL-V04: Pulse Cutter, Bolt Driver, Arc Tap, Foam Lance and Hammer Coil; **not Riveter**.
- LL-V05: Guard Ring, Arc Sentry, Decoy Cell and all five modules; **not Sweep Drone or Beacon Lance**.
- LL-V06: Snapjaw, Rivet Sentry, Haul Jack, Beacon Moth and Dock Warden; **not Sweeper**.
- LL-V07: all five signature machines.
- LL-V09–LL-V12: Canal, Signal, Ash and Crown districts.
- LL-V15: covers last, only after gameplay art is complete. Requested sizes: 1920×1080, 800×1200 and 800×800; no baked text.
- LL-V16: district maps and ending.

${table(visualHeaders, ["LL-V02", ["LL-V04", "All tools except Riveter; Riveter belongs to Account 1."], ["LL-V05", "Guard Ring, Arc Sentry, Decoy Cell and all modules; not Sweep Drone or Beacon Lance."], ["LL-V06", "Snapjaw, Rivet Sentry, Haul Jack, Beacon Moth and Dock Warden; not Sweeper."], "LL-V07", "LL-V09", "LL-V10", "LL-V11", "LL-V12", "LL-V15", "LL-V16"])}

### Motion and VFX IDs

Generate still pose sheets, not videos. Account 2 owns LL-M10 Snapjaw slice and LL-M11–M13. For LL-M02/03/07/08, generate only distinct poses for the other rigs/tools/devices if needed; do not duplicate Wren/Riveter/Sweep Drone/Beacon Lance poses. Account 2 owns LL-FX09 and LL-FX12; generic stamps belong to Account 1.

${table(motionHeaders, [["LL-M02", "Other rigs only if distinct; do not duplicate Wren."], ["LL-M03", "Other rigs only if distinct; do not duplicate Wren."], ["LL-M07", "Remaining tools only; Riveter belongs to Account 1."], ["LL-M08", "Remaining devices only; Sweep Drone and Beacon Lance belong to Account 1."], ["LL-M10", "Snapjaw only; Sweeper belongs to Account 1."], "LL-M11", "LL-M12", "LL-M13"])}

${table(fxHeaders, ["LL-FX09", "LL-FX12"])}

## Account 2 audio — maximum 43 video seconds

Generate audio only if art is complete or stills are free. These are optional captures; if art consumes the 50-credit pool, skip them and the agent generates the audio. Do not regenerate Account 1 core audio.

| Priority | Source video | Seconds | Final ID / purpose |
|---|---|---:|---|
| 1 | LL-AUD-06-survival-motif-9s.mp4 | 9 | LL-MU3 Long Haul; 4 bars at 108 BPM. |
| 2 | LL-AUD-07-ending-motif-10s.mp4 | 10 | LL-MU4 All Lights; 3 bars at 76 BPM plus short tail, warm resolution. |
| 3 | LL-AUD-08-canal-bed-6s.mp4 | 6 | LL-S29 Canal; sluice/water texture. |
| 4 | LL-AUD-09-signal-bed-6s.mp4 | 6 | LL-S29 Signal; relay hum. |
| 5 | LL-AUD-10-ash-bed-6s.mp4 | 6 | LL-S29 Ash; rail wind. |
| 6 | LL-AUD-11-crown-bed-6s.mp4 | 6 | LL-S29 Crown; electrical air. |

Total maximum is 43 seconds, leaving 7 credits of conservative 1-credit/second headroom for still-image costs or one targeted retry. Use the displayed credit cost at 360p. The agent may extend each 6-second bed to 12 seconds and arrange the short motifs into full 16-bar stems. No vocals, no commercial samples, no unrelated ambience beneath music.

${table(audioHeaders, [["LL-S29", "Canal, Signal, Ash and Crown only, 6-second captures; agent may extend to 12 seconds."]])}

${table(musicHeaders, [
  ["LL-MU3", "4-bar 9-second motif only; agent creates the rest layer."],
  [
    "LL-MU4",
    "3-bar 10-second motif plus short tail; agent may extend to 16 bars.",
  ],
])}

Unlisted audio IDs are agent fallback after credits are exhausted. Do not generate them in this account.
`;

await writeFile("docs/google-flow-account-1.md", account1);
await writeFile("docs/google-flow-account-2.md", account2);
console.log("Wrote two standalone, disconnected-account Flow prompts.");
