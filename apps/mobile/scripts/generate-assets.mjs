import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(scriptDirectory, "..");
const assetRoot = path.join(appRoot, "assets");
const imageRoot = path.join(assetRoot, "images");
fs.mkdirSync(imageRoot, { recursive: true });

async function render(sourceName, outputName, size) {
  const source = fs.readFileSync(path.join(assetRoot, sourceName));
  await sharp(source, { density: 240 })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(imageRoot, outputName));
}

await render("brand-icon.svg", "icon.png", 1024);
await render("brand-icon.svg", "splash-icon.png", 512);
await render("adaptive-icon-foreground.svg", "android-icon-foreground.png", 432);
await render("adaptive-icon-monochrome.svg", "android-icon-monochrome.png", 432);
await sharp({ create: { width: 432, height: 432, channels: 4, background: "#F6F3EC" } })
  .png()
  .toFile(path.join(imageRoot, "android-icon-background.png"));
await render("brand-icon.svg", "favicon.png", 64);
