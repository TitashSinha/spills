const url = process.env.SPILLS_VERIFY_URL ?? 'http://127.0.0.1:3001';
const response = await fetch(`${url}/api/search`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: 'blue ocean coastline', admittedIds: [], excludedIds: [], purpose: 'eligible' }), signal: AbortSignal.timeout(5000) });
const result = await response.json();
console.log(JSON.stringify({ status: response.status, mode: result.mode, reason: result.reason, model: result.model, latencyMs: result.latencyMs, usage: result.usage, count: result.ids?.length }, null, 2));
if (!response.ok || result.mode !== 'jev' || !result.model || !result.usage) process.exitCode = 1;
