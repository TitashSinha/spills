import { expect, it } from 'vitest';
import { createJevTransport } from './jev-transport';
import { createFixtureProvider } from './photo-provider';
import initial from '../data/photos.json';

it('uses the official typed SDK with pinned model and metadata-only state', async () => {
  let payload: Record<string, unknown> | undefined, endpoint = '';
  const photo = createFixtureProvider(initial).get(initial[0].id)!;
  const transport = createJevTransport('unit-test-key', async (url, init) => {
    endpoint = url; payload = JSON.parse(String(init?.body));
    return Response.json({ model: 'jev-1.13.0', usage: { input_tokens: 10, output_tokens: 2 }, answers: { [photo.id]: { type: 'score', score: 2, confidence: 0.8 } } });
  });
  const result = await transport('blue ocean', [photo], new AbortController().signal);
  expect(endpoint).toBe('https://api.typesafe.ai/v1/systemone');
  expect(payload?.model).toBe('jev-1.13.0');
  expect(Object.keys(payload?.questions as object)).toEqual([photo.id]);
  expect(JSON.stringify(payload)).not.toContain('unit-test-key');
  expect(JSON.stringify(payload)).not.toContain(photo.src);
  expect(result.answers[photo.id]).toMatchObject({ score: 2, confidence: 0.8 });
});
it('does not retry an SDK failure', async () => {
  let calls = 0;
  const transport = createJevTransport('unit-test-key', async () => { calls++; return Response.json({ error: 'unavailable' }, { status: 503 }); });
  await expect(transport('blue ocean', [initial[0]], new AbortController().signal)).rejects.toThrow();
  expect(calls).toBe(1);
});
