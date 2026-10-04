import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { AutoProcessor, CLIPVisionModelWithProjection, RawImage, env } from '@huggingface/transformers';

const modelId = 'Xenova/clip-vit-base-patch32';
const revision = 'd15189d7028b43f1d3e65039190477f6af591c2a';
const weightsSha256 = 'fd6e1402a588279d1723c7534d4bcba5bc0b14b47dfab0e46f8c47b8270d7d40';
env.cacheDir = './tmp/model-cache';
const photos = [...JSON.parse(await fs.readFile('src/data/photos.json', 'utf8')), ...JSON.parse(await fs.readFile('src/data/reserve-photos.json', 'utf8'))];
const processor = await AutoProcessor.from_pretrained(modelId, { revision });
const model = await CLIPVisionModelWithProjection.from_pretrained(modelId, { revision, dtype: 'fp32', device: 'cpu' });
const entries = [];
try {
  const weights = await fs.readFile(`${env.cacheDir}/${modelId}/${revision}/onnx/vision_model.onnx`);
  if (createHash('sha256').update(weights).digest('hex') !== weightsSha256) throw new Error('Model weights do not match the pinned repository LFS hash');
  for (const photo of photos) {
    const path = `public${photo.src}`;
    const fingerprint = createHash('sha256').update(await fs.readFile(path)).digest('hex');
    if (fingerprint !== photo.fingerprint) throw new Error(`Fixture bytes changed: ${photo.id}`);
    const inputs = await processor(await RawImage.read(path));
    const { image_embeds } = await model(inputs);
    const values = Array.from(image_embeds.data);
    const norm = Math.hypot(...values);
    if (values.length !== 512 || !norm || !values.every(Number.isFinite)) throw new Error(`Invalid features: ${photo.id}`);
    entries.push({ id: photo.id, fingerprint, vector: values.map(value => Number((value / norm).toFixed(7))) });
    console.log(`Prepared ${entries.length}/${photos.length}`);
  }
  await fs.writeFile('src/data/image-features.json', JSON.stringify({ model: modelId, revision, weightsSha256, library: '@huggingface/transformers@4.3.0', dtype: 'fp32', dimensions: 512, preparedAt: new Date().toISOString(), entries }));
} finally { await model.dispose(); }
