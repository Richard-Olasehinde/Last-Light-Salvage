import { copyFile, mkdir, readFile } from "node:fs/promises";
await mkdir("dist", { recursive: true });
const manifest = JSON.parse(await readFile("asset-manifest.json", "utf8"));
if (manifest.assets.some((a) => a.releaseStatus !== "approved"))
  throw new Error("Unapproved asset in release manifest");
await copyFile("asset-manifest.json", "dist/asset-manifest.json");
console.log(
  `Manifest copied: ${manifest.assets.length} approved assets (production in progress).`,
);
