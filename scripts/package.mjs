import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
const build =
  process.env.BUILD_ID ??
  `milestone-01-${execFileSync("git", ["rev-parse", "--short", "HEAD"]).toString().trim()}`;
execFileSync("npm", ["run", "build"], {
  stdio: "inherit",
  env: { ...process.env, BUILD_ID: build },
});
await mkdir("release", { recursive: true });
const zip = `release/last-light-salvage-${build}.zip`;
await rm(zip, { force: true });
execFileSync("zip", ["-qr", "../" + zip, "."], { cwd: "dist" });
execFileSync("unzip", ["-t", zip], { stdio: "inherit" });
const entries = await readdir("dist", { recursive: true });
const files = (
  await Promise.all(
    entries.map(async (f) => ((await stat(`dist/${f}`)).isFile() ? f : null)),
  )
).filter(Boolean);
if (!files.includes("index.html") || !files.includes("asset-manifest.json"))
  throw new Error("Package root is incomplete");
const total = (
  await Promise.all(
    files.map(async (f) => {
      const s = await stat(`dist/${f}`);
      return s.isFile() ? s.size : 0;
    }),
  )
).reduce((a, b) => a + b, 0);
if (total > 250 * 1024 * 1024 || files.length > 1500)
  throw new Error("Package exceeds portal limits");
const bytes = await readFile(zip);
const sha256 = createHash("sha256").update(bytes).digest("hex");
await writeFile(
  "release/package.json",
  JSON.stringify(
    {
      build,
      sha256,
      files: files.length,
      flavor: process.env.VITE_BUILD_FLAVOR ?? "local",
      uncompressedBytes: total,
      zipBytes: bytes.length,
      sourceCommit: execFileSync("git", ["rev-parse", "HEAD"])
        .toString()
        .trim(),
      status: "milestone-engineering-not-submission",
    },
    null,
    2,
  ),
);
console.log(
  `${zip}\nSHA256 ${sha256}\n${files.length} files, ${total} uncompressed bytes`,
);
execFileSync("node", ["scripts/package-smoke.mjs"], { stdio: "inherit" });
