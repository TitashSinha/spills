import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { classifyPixel, COLOUR_NAMES } from '../src/lib/colours.ts';

for (const manifest of ['photos.json', 'reserve-photos.json']) {
  const file = new URL(`../src/data/${manifest}`, import.meta.url);
  const photos = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
  for (const photo of photos) {
    const imagePath = new URL(`../public${photo.src}`, import.meta.url);
    const image = sharp(fileURLToPath(imagePath));
    const metadata = await image.metadata();
    // The served thumbnail can differ from the API's requested-size metadata.
    const swapped = metadata.orientation && metadata.orientation >= 5 && metadata.orientation <= 8;
    photo.width = swapped ? metadata.height : metadata.width;
    photo.height = swapped ? metadata.width : metadata.height;
    photo.pool = manifest === 'photos.json' ? 'initial' : 'reserve';
    photo.fingerprint = createHash('sha256').update(await readFile(imagePath)).digest('hex');
    const { data, info } = await image.rotate().resize(64, 64, { fit: 'inside' }).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
    const counts = Object.fromEntries(COLOUR_NAMES.map(name => [name, 0]));
    for (let i = 0; i < data.length; i += info.channels) counts[classifyPixel(data[i], data[i + 1], data[i + 2])]++;
    const pixels = info.width * info.height;
    photo.colours = Object.fromEntries(Object.entries(counts).map(([name, count]) => [name, Math.round(count / pixels * 10000) / 10000]));
  }
  await writeFile(file, `${JSON.stringify(photos, null, 2)}\n`);
  console.log(`Measured dimensions, fingerprints and pixel colour coverage for ${photos.length} photographs.`);
}
