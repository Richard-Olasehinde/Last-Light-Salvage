import { readFile, writeFile } from "node:fs/promises";
const source = (
  await readFile("docs/02 - Google Flow Production.md", "utf8")
).replace(/\r\n/g, "\n");
const ownerPolicy = await readFile("scripts/flow-policy.md", "utf8");
const groups = [
  [
    "LL-V01",
    "LL-V01/chassis; wheel-pod-left; wheel-pod-right; front-bumper; tool-mount; hook-latch; teal-lamp; glass-panes; operator-light-panel; scratched-state; shadow-stamp; N/E/S/W alignment",
    "Master visual prompt; this is the first neutral reference.",
  ],
  [
    "LL-V02",
    "LL-V02/Dart; Relay; Atlas — each body/pods/mounts/hook/lamps/damage/status-01..08; Atlas/hatch",
    "Approved LL-V01 neutral anchors and registration.",
  ],
  [
    "LL-V03",
    "LL-V03/weight-01..03; casing; discharged; active-ring; broken-plate; couplers; taut-segments; loose-cable; knots; lift/twin/mobile-relay sockets; spare-marker",
    "Approved LL-V01 rear socket (256,442) and collision radii.",
  ],
  [
    "LL-V04",
    "LL-V04/Riveter; Pulse-Cutter; Bolt-Driver; Arc-Tap; Foam-Lance; Hammer-Coil — base/axis/heat/aperture/charge/recoil/icon each",
    "Approved LL-V01 front muzzle (256,86) and mount (256,185).",
  ],
  [
    "LL-V05",
    "LL-V05/Sweep-Drone; Guard-Ring; Arc-Sentry; Beacon-Lance; Decoy-Cell; Tether-Guide; Hull-Plating; Compact-Axle; Field-Capacitor; Recycler; grade-badges",
    "Approved LL-V01 mounts (178,258)/(334,258); LL-V04 kit alignment.",
  ],
  [
    "LL-V06",
    "LL-V06/Sweeper; Snapjaw; Rivet-Sentry; Haul-Jack; Beacon-Moth; Dock-Warden — shell/joints/warning/open/disabled/scrap",
    "Approved LL-V01 scale and neutral lighting; master visual prompt.",
  ],
  [
    "LL-V07",
    "LL-V07/Stamp-Press; Floodgate-Engine; Relay-Crown; Boiler-Keeper; Grid-Keeper — full/weak/plate/core/closed/open/disabled; floor-shadow; lanes; shutdown",
    "Approved LL-V06 grammar plus LL-V01 scale; File 01 boss timings.",
  ],
  [
    "LL-V08",
    "LL-V08/tiles-256; edge-variants; pillars; narrow/wide-gates; pumps; press-arm; crane; side-pocket; grunge-stamps",
    "Approved LL-V01; Foundry swatches; File 01 LL01–LL05.",
  ],
  [
    "LL-V09",
    "LL-V09/channel-fill; dry-top; walkway; draw-gates; valve; pumps; tank; railing; causeway; water-beads; ripples",
    "Approved LL-V01/LL-V08 tile scale; Canal swatches; LL06–LL10.",
  ],
  [
    "LL-V10",
    "LL-V10/platforms; towers; antennae; floor; belt-trench; relay-sockets; warning-plates",
    "Approved LL-V01/LL-V08 tile scale; Signal swatches; LL11–LL15.",
  ],
  [
    "LL-V11",
    "LL-V11/asphalt; ash-marker; rails; planks; service-pad; siding; pressure-grate; shutters; soot",
    "Approved LL-V01/LL-V08 tile scale; Ash swatches; LL16–LL20.",
  ],
  [
    "LL-V12",
    "LL-V12/floor; entrance; lane-gates; grid-plinth; capture-portal; city-patches-off/on; pylons",
    "Approved LL-V01/LL-V08 tile scale; Crown swatches; LL21–LL25.",
  ],
  [
    "LL-V13",
    "LL-V13/bearing; relay; casing; coolant; condenser; legendary-core; scrap; salvage; Trust; life; dash; power; tether; extraction; settings/gate; UI-trim; plate-states; slot-states; locked-map",
    "Approved LL-V01 palette; UI01–UI07 native layout references.",
  ],
  [
    "LL-V14",
    "LL-V14/dust-01..08; sparks-01..08; flecks-01..08; muzzle-01..08; arcs-01..06; mist-01..04; shields-01..06; edges-01..06; bursts-01..06; waveform-01..06; ash-01..06",
    "Approved LL-V01/LL-V04/LL-V06; LL-FX01–LL-FX12 exact budgets.",
  ],
  [
    "LL-V15",
    "LL-V15/cover-16x9; cover-2x3; cover-square",
    "Approved LL-V01 with two LL-V03 batteries and one LL-V06 machine; quiet title area, no text.",
  ],
  [
    "LL-V16",
    "LL-V16/Foundry; Canal; Signal; Ash; Crown — map-before/after/markers/panorama; Crown/world-relight",
    "Approved LL-V08–LL-V12 matched layouts; LL-V01 scale; ending shot plan.",
  ],
  ...Array.from({ length: 16 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    const refs = {
      1: "LL-V01; LL-S01",
      2: "LL-V01/LL-V02; LL-S02; LL-FX01",
      3: "LL-V01/LL-V02; LL-S03; LL-FX02",
      4: "LL-V01 hook; LL-V03 sockets; LL-S04/05; LL-FX03",
      5: "LL-V03 cable/cargo; LL-S06; LL-FX03",
      6: "LL-V03 cable; LL-S07/08; LL-FX04",
      7: "LL-V04 tools; LL-S09–S14; LL-FX05",
      8: "LL-V05 devices; LL-S15/16; LL-FX06",
      9: "LL-V01/LL-V06; LL-S17; LL-FX07",
      10: "LL-V06 Sweeper/Snapjaw; LL-S18; LL-FX08",
      11: "LL-V06 Sentry/Haul Jack; LL-S19/20; LL-FX08/04",
      12: "LL-V06 Moth/Warden; LL-S21/22; LL-FX08/09",
      13: "LL-V07 signatures; LL-S23; LL-FX08/09; File 01 timings",
      14: "LL-V01/LL-V06; LL-S24/25; LL-FX10",
      15: "LL-V03/LL-V12 gate; LL-S26/27; LL-FX11/12",
      16: "LL-V04/LL-V05/LL-V13; UI01–UI07; LL-S28",
    };
    return [
      `LL-M${n}`,
      `LL-M${n}/keyframe-strip; neutral/anticipation/contact/overshoot/recovered as applicable; review timestamps separate`,
      refs[i + 1],
    ];
  }),
  ...Array.from({ length: 12 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return [
      `LL-FX${n}`,
      `LL-FX${n}/transparent-stamps; separate named cells`,
      i < 3
        ? "LL-V14; LL-V01/LL-V03"
        : i < 6
          ? "LL-V14; LL-V03/LL-V04/LL-V05"
          : "LL-V14; LL-V06/LL-V07/LL-V12",
    ];
  }),
  ...Array.from({ length: 29 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    const variants = {
      3: "v1..v3",
      9: "v1..v4",
      10: "v1..v3",
      11: "v1..v3",
      13: "v1..v3",
      16: "v1..v3",
      17: "metal/wet/ceramic-v1..v3",
      24: "v1..v4",
    };
    return [
      `LL-S${n}`,
      `LL-S${n}/${variants[i + 1] ?? "isolated-take"}; separate stems where named`,
      i === 0
        ? "LL-V01 idle; LL-M01"
        : i === 1
          ? "LL-V01/LL-V02 drive; LL-M02"
          : i === 2
            ? "LL-V01 dash; LL-M03"
            : i >= 3 && i <= 7
              ? "LL-V01/LL-V03 hook/tether; LL-M04–M06"
              : i >= 8 && i <= 13
                ? "LL-V04 tools; LL-M07"
                : i >= 14 && i <= 16
                  ? "LL-V05 devices; LL-M08/M09"
                  : i >= 17 && i <= 22
                    ? "LL-V06/LL-V07 machines; LL-M10–M13"
                    : i === 23
                      ? "LL-V06 disable; LL-M14"
                      : i === 24
                        ? "LL-V01 defeat; LL-M14"
                        : i === 25
                          ? "LL-V03/LL-V12 extraction; LL-M15"
                          : i === 26
                            ? "LL-V16 ending; LL-M15"
                            : i === 27
                              ? "LL-V13/UI02/UI05; LL-M16"
                              : "LL-V08–LL-V12 district beds; quiet Workshop",
    ];
  }),
  [
    "LL-MU1",
    "LL-MU1/Power-Left; 16 bars + tail",
    "Approved palette and quiet Workshop; no vocals.",
  ],
  [
    "LL-MU2",
    "LL-MU2/Foundry; Canal; Signal; Ash; Crown — intro/base/pressure/extraction each 16 bars",
    "Approved LL-V08–LL-V12; one tonal variation per district.",
  ],
  [
    "LL-MU3",
    "LL-MU3/Long-Haul; rest-layer; aligned 108 BPM",
    "Approved Survival route grammar; LL-V08–LL-V12.",
  ],
  [
    "LL-MU4",
    "LL-MU4/All-Lights; 16 bars + resolution",
    "Approved LL-V16 ending and LL-MU1 motif; credits only.",
  ],
  ...Array.from({ length: 7 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return [
      `UI${n}`,
      `UI${n}/registered-plates-and-named-pieces`,
      i === 0
        ? "LL-V13 trim; native text/focus stays separate"
        : i === 1
          ? "LL-V13/UI01; native modal layout"
          : i === 2
            ? "LL-V13/UI01; native switches"
            : i === 3
              ? "LL-V13/UI01; native toast text"
              : i === 4
                ? "LL-V13 currency/Trust; native receipt text"
                : i === 5
                  ? "LL-V13/UI02; native loading/ad state"
                  : "LL-V13/UI01/UI02; native map/workshop labels",
    ];
  }),
  ...Array.from({ length: 6 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return [
      `UI-S${n}`,
      `UI-S${n}/${i === 0 ? "v1/v2" : i === 5 ? "begin/end" : "isolated-take"}`,
      "UI01–UI07 approved plates; native semantic labels.",
    ];
  }),
];
const table = groups
  .map(([id, out, ref]) => `| ${id} | ${out} | ${ref} |`)
  .join("\n");
const prefix = `# Last Light Salvage — copy-ready Google Flow master request

Copy this entire file into the Last Light Salvage Flow project. It is one production package: preserve every numbered brief and stable output ID below. The owner update at the top controls credit use, embedded-audio capture and transfer size; the numbered briefs remain the art, anchor and timing specification. Generate LL-V01 first and approve it before matching outputs. Core audio captures 1 and 2 are the short SFX/music tests; do not spend extra credits on separate tests. Temporary silence is allowed only for local engineering; release requires approved Flow art/VFX and either Flow-derived or explicitly authorized agent-generated audio.

${ownerPolicy}

## Expected IDs and required references

IDs below are stable manifest IDs. A slash names a separately registered output; ranges such as 01..08 mean one file per number. Preserve exact group IDs in filenames and manifest entries. Use the detailed numbered briefs below as authoritative for every named part, timing and output.

| Group ID | Expected output ID(s) | Required reference |
|---|---|---|
${table}

## Full numbered production briefs (copy with the master)

`;
await writeFile(
  "docs/google-flow-master-request.md",
  prefix +
    source.replace(
      /^# Last Light Salvage — Google Flow, motion, VFX and audio\r?\n/,
      "",
    ),
);
console.log(`Wrote ${groups.length} ID mappings plus all numbered briefs.`);
