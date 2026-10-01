import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { classifyPixel, COLOUR_NAMES } from '../src/lib/colours.ts';

const file = new URL('../src/data/photos.json', import.meta.url);
const photos = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
for (const photo of photos) {
  const imagePath = new URL(`../public${photo.src}`, import.meta.url);
  const { data, info } = await sharp(fileURLToPath(imagePath)).resize(64, 64, { fit: 'inside' }).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const counts = Object.fromEntries(COLOUR_NAMES.map(name => [name, 0]));
  for (let i = 0; i < data.length; i += info.channels) counts[classifyPixel(data[i], data[i + 1], data[i + 2])]++;
  const pixels = info.width * info.height;
  photo.colours = Object.fromEntries(Object.entries(counts).map(([name, count]) => [name, Math.round(count / pixels * 10000) / 10000]));
}
await writeFile(file, `${JSON.stringify(photos, null, 2)}\n`);
console.log(`Measured actual pixel colour coverage for ${photos.length} photographs.`);
