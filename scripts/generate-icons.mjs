import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDirectory = path.join(projectRoot, "public");
const source = await readFile(path.join(publicDirectory, "retail-risk-lab-icon.svg"));

await Promise.all([
  sharp(source)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDirectory, "retail-risk-lab-icon-512.png")),
  sharp(source)
    .resize(64, 64)
    .png()
    .toFile(path.join(publicDirectory, "favicon-64.png")),
]);
