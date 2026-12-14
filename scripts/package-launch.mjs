#!/usr/bin/env node
/**
 * CrazyGames Basic/Full launch packaging.
 *
 *   node scripts/package-launch.mjs basic|full
 *
 * Produces, under release/:
 *   last-light-breach-<flavor>.zip            archive copy (defender-safe level-6 deflate)
 *   last-light-breach-<flavor>-upload/        extracted drag-and-drop portal root
 *   BUILD-PROVENANCE-<flavor>.md              build id, commit, checksum, sizes
 *
 * The packaged index.html gains the official static SDK v3 <script> tag;
 * src/platform/sdk.ts only ever passively waits for it (no dynamic script
 * injection in the bundle). Ads stay off in both flavors until the owner
 * rebuilds Full with VITE_ADS_ENABLED=true after platform approval.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const flavor = process.argv[2];
if (!["basic", "full"].includes(flavor)) {
  console.error("usage: node scripts/package-launch.mjs <basic|full>");
  process.exit(1);
}
const cgFlavor = `crazygames-${flavor}`;
const sha = execFileSync("git", ["rev-parse", "--short", "HEAD"])
  .toString()
  .trim();
const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
const buildId = `${flavor}-${sha}-${date}`;
const zipName = `last-light-breach-${flavor}.zip`;
const uploadDir = `release/last-light-breach-${flavor}-upload`;

console.log(`\n== packaging ${cgFlavor} (BUILD_ID=${buildId}) ==`);

// 1) Flavor build — ads disabled in both packages.
execFileSync("npm", ["run", "build"], {
  stdio: "inherit",
  env: {
    ...process.env,
    VITE_BUILD_FLAVOR: cgFlavor,
    VITE_ADS_ENABLED: "false",
    BUILD_ID: buildId,
  },
});

// 2) Static SDK tag in the packaged head.
const sdkTag =
  '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>';
const htmlPath = "dist/index.html";
let html = await readFile(htmlPath, "utf8");
if (!html.includes(sdkTag)) {
  if (!html.includes("</head>")) throw new Error("dist/index.html has no </head>");
  html = html.replace("</head>", `    ${sdkTag}\n  </head>`);
  await writeFile(htmlPath, html);
}
if (html.includes("sdk.crazygames.com") && !html.includes(sdkTag))
  throw new Error("SDK tag missing after rewrite");

// 3) Size stats.
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}
const files = await walk("dist");
const bytesOf = async (p) => (await import("node:fs/promises")).stat(p).then((s) => s.size);
let totalBytes = 0;
for (const f of files) totalBytes += await bytesOf(f);
let entryBytes = 0;
for (const f of files) {
  if (f.endsWith(".html") || f.endsWith(".js") || f.endsWith(".css"))
    entryBytes += await bytesOf(f);
}
const mb = (n) => `${(n / 1024 / 1024).toFixed(2)} MB`;

// 4) ZIP (level-6 deflate: level-9 + stripped attributes trips Defender
//    heuristics on web-game archives — see sibling-project launch notes).
await mkdir("release", { recursive: true });
await rm(path.join("release", zipName), { force: true });
execFileSync(
  "python3",
  [
    "-c",
    `import sys, zipfile, os
src, dst = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for root, _, names in os.walk(src):
        for n in sorted(names):
            p = os.path.join(root, n)
            z.write(p, os.path.relpath(p, src))
print("zipped", dst)`,
    "dist",
    path.join("release", zipName),
  ],
  { stdio: "inherit" },
);
const zipBytes = (await import("node:fs/promises"))
  .stat(path.join("release", zipName))
  .then((s) => s.size);
const zipSha = createHash("sha256")
  .update(await readFile(path.join("release", zipName)))
  .digest("hex");

// 5) Extracted drag-and-drop upload root.
await rm(uploadDir, { recursive: true, force: true });
await cp("dist", uploadDir, { recursive: true });

// 6) Provenance document.
const provenance = `# Build provenance — Last Light: Breach (${flavor.toUpperCase()} Launch)

| Field | Value |
|---|---|
| Build ID | \`${buildId}\` |
| Flavor | \`${cgFlavor}\` |
| Source commit | \`${execFileSync("git", ["rev-parse", "HEAD"]).toString().trim()}\` |
| Built (UTC) | ${new Date().toISOString()} |
| Ads flag | \`VITE_ADS_ENABLED=false\` (Full is rebuilt with \`true\` only after platform approval) |
| Files | ${files.length} |
| Uncompressed | ${mb(totalBytes)} |
| Initial entry (HTML+JS+CSS) | ${mb(entryBytes)} |
| ZIP | \`${zipName}\` — ${mb(await zipBytes)} |
| ZIP SHA-256 | \`${zipSha}\` |

## Upload

1. CrazyGames Developer Portal → your game draft → **Upload new version**
   (clear old files in the box first; never **Delete submission**).
2. Drag the top-level contents of \`release/last-light-breach-${flavor}-upload/\`
   ( \`index.html\`, \`assets/\`, \`asset-manifest.json\` ) directly into the
   upload box — or upload the ZIP if the portal accepts archives.
3. Settings: **HTML5**, **Mobile supported**, **Landscape** orientation
   (re-check after upload), **Yes — Data Module**, **SDK Mute = on**,
   **Online multiplayer = off**, **Ads OFF** for Basic.
4. Listing copy, covers, preview videos and the hosted-preview QA
   checklist: \`docs/CRAZYGAMES-LAUNCH-SHEET.md\`.

Packaged \`index.html\` includes the official static SDK v3 tag
\`https://sdk.crazygames.com/crazygames-sdk-v3.js\`; the bundle never
injects scripts dynamically.
`;
await writeFile(path.join("release", `BUILD-PROVENANCE-${flavor}.md`), provenance);

console.log(
  `\nOK ${buildId}: ${files.length} files, ${mb(totalBytes)} uncompressed, ` +
    `entry ${mb(entryBytes)}, zip ${mb(await zipBytes)} sha256 ${zipSha.slice(0, 16)}…`,
);
console.log(`   ${path.join(uploadDir)}/  (drag-and-drop root)`);
console.log(`   release/${zipName}`);
console.log(`   release/BUILD-PROVENANCE-${flavor}.md`);
