import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";

const metadata = JSON.parse(await readFile("release/package.json", "utf8"));
const zip = resolve(`release/last-light-salvage-${metadata.build}.zip`);
const root = await mkdtemp(join(tmpdir(), "last-light-package-"));
execFileSync("unzip", ["-q", zip, "-d", root]);
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
};
const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, "http://package.test").pathname;
    const file = resolve(root, `.${path === "/" ? "/index.html" : path}`);
    if (!file.startsWith(`${root}/`)) {
      response.writeHead(403).end();
      return;
    }
    const body = await readFile(file);
    response
      .writeHead(200, {
        "content-type": mime[extname(file)] ?? "application/octet-stream",
      })
      .end(body);
  } catch {
    response.writeHead(404).end();
  }
});
try {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(base);
  if (!response.ok) throw new Error(`Package root: ${response.status}`);
  const html = await response.text();
  if (!html.includes("Last Light Salvage"))
    throw new Error("Package root is not the game");
  const resources = [...html.matchAll(/(?:src|href)="([^" ]+)"/g)]
    .map((m) => m[1])
    .filter((path) => path.startsWith("./assets/"));
  if (
    !resources.some((path) => path.endsWith(".js")) ||
    !resources.some((path) => path.endsWith(".css"))
  )
    throw new Error("Package is missing relative game resources");
  for (const path of resources) {
    const asset = await fetch(new URL(path, `${base}/`));
    if (!asset.ok || !(await asset.arrayBuffer()).byteLength)
      throw new Error(`Package resource failed: ${path}`);
  }
  const manifest = await fetch(`${base}/asset-manifest.json`);
  if (!manifest.ok || (await manifest.json()).title !== "Last Light Salvage")
    throw new Error("Asset manifest failed");
  console.log(
    `Extracted-root HTTP smoke: index, ${resources.length} bundled resources and manifest OK.`,
  );
} finally {
  await new Promise((done) => server.close(done));
  await rm(root, { recursive: true, force: true });
}
