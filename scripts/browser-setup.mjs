import chromium from "@sparticuz/chromium";
import { inflate } from "../node_modules/@sparticuz/chromium/build/esm/lambdafs.js";
await inflate("node_modules/@sparticuz/chromium/bin/al2023.tar.br");
const path = await chromium.executablePath();
console.log(`Chromium ready: ${path}`);
