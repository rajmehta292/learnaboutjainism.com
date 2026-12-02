import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.resolve(scriptDir, '..');
const source = path.join(mobileRoot, 'assets/store/google-play-feature-graphic.svg');
const destination = path.join(mobileRoot, 'assets/store/google-play-feature-graphic.png');
const iconSource = path.join(mobileRoot, 'assets/images/icon.png');
const iconDestination = path.join(mobileRoot, 'assets/store/google-play-icon.png');

await sharp(source).png().toFile(destination);
await sharp(iconSource).resize(512, 512).png().toFile(iconDestination);
console.log(`Generated ${path.relative(mobileRoot, destination)} (1024 × 500).`);
console.log(`Generated ${path.relative(mobileRoot, iconDestination)} (512 × 512).`);
