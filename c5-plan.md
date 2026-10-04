# C5 — Jev and evaluated visual retrieval

Date: 2026-10-04. Execute inline with executing-plans; no concurrent agents. Continue in the current checkout on `codex/c5-jev-visual-search`, following the approved checkpoint workflow.

**Goal:** add independently evaluated image retrieval and a bounded server-only Jev search decision, preserving all canvas interactions.

**Architecture:** precompute normalized CLIP vision vectors for the 72 local verified fixture files; keep weights outside Git and the browser. A shared matcher serves direct image searches and Spill Again. A Next.js POST route validates requests, builds metadata candidates itself, calls Jev with typed scores, and returns only admitted candidate IDs. Client requests are debounced and cancelled; deterministic results remain available throughout.

**Stack:** existing Next.js/TypeScript/Vitest/Sharp; pinned `@typesafe-ai/sdk@0.6.0`; offline preparation only `@huggingface/transformers@4.3.0`; `Xenova/clip-vit-base-patch32` revision `d15189d7028b43f1d3e65039190477f6af591c2a`. Jev version `jev-1.13.0`. The originally researched 3.8.1 installed vulnerable Sharp; upgraded to 4.3.0 and verified its installed CLIP API and clean dependency audit.

## Constraints and gates

- Keep, Release, Undo, Spill Again and all physical motion/750 ms hold behaviour stay intact. No vibration, sound, navigation, accounts, uploads or stock-provider deployment.
- Reserve photos enter direct search only after a completed Spill Again. Keep geometry and history remain session-local.
- Query maximum 120 characters; server owns the catalogue, caps at 72 candidates, uses a 2 second deadline, disables SDK retries/logging, and never sends the key to the browser.
- Local cache: maximum 100 entries, 5 minute lifetime; bounded process-local rate limiting. This is prototype protection, not distributed deployment protection.
- High-confidence relevant Jev scores may expand a multi-word query; exact deterministic single-word/prefix/colour behaviour is retained. Unavailable, low-confidence, invalid, stale and timed-out results fall back.
- No full `c5` tag without a real Jev call, model/usage/latency evidence and independent image relevance evaluation. If configuration remains unavailable, record a verified partial checkpoint without claiming live integration.

## Task 1 — Local image features and independent evaluation

Files: `scripts/prepare-features.mjs`, `scripts/evaluate-features.mjs`, `src/data/image-features.json`, `src/data/relevance-labels.json`, `src/lib/image-features.ts`, its tests; `photo-provider.ts`, `photo-batches.ts` and tests.

- [x] Make and visually inspect a numbered contact sheet. Label ocean/nature subject, colour and photographic style examples before examining model rankings. Freeze labels in JSON and compare precision at five against C4 metadata/colour matching.
- [x] Write failing tests for similarity ranking, self-exclusion, missing/invalid/hash-mismatched vectors, finite normalized data, reserve isolation, and agreement between provider and Spill Again.
- [x] Run `npm test -- src/lib/image-features.test.ts`; confirm missing capability failure.
- [x] Prepare normalized 512-value vectors using local decoded image bytes. Store model revision, dtype, thumbnail hashes and library version. Validate hashes at preparation and in fixture tests. No weights enter runtime bundles.
- [x] Implement `createImageMatcher(features)` returning a shared `PhotoMatcher`. Evaluation rejected standalone cosine >= 0.7. Revised hypothesis: hybrid 0.6 cosine + 0.25 measured-colour intersection + 0.15 shared curated tag; admit cosine >= 0.5 or shared tag or colour intersection >= 0.7. Freeze four additional visually labelled holdout sources before evaluating that revised matcher. Missing source features use C4 fallback; candidate records never originate in model output.
- [x] Run the evaluation script; retain the visual method only if aggregate precision at five improves over C4. Report per-case regressions and the limited sample size.
- [x] Inject the same matcher into `createFixtureProvider(catalogue, matcher)` and `planSpill(..., matcher)` so image-query spilling uses identical eligibility. Re-run provider/batch/feature tests.

## Task 2 — Typed Jev boundary and bounded fallback

Files: `src/lib/jev-search.ts`, `src/lib/jev-search.test.ts`, `src/app/api/search/route.ts`, `.env.example`, `scripts/verify-jev.mjs`.

Interfaces: validated request `{query: string, admittedIds: string[], excludedIds: string[], purpose: 'eligible' | 'spill'}`; response `{ids: string[], mode: 'jev' | 'fallback', reason: string, latencyMs: number}`. The server rebuilds permitted candidates from trusted manifests. Neither client IDs nor API answers create records.

- [x] Test invalid body/query/unknown ID rejection, candidate isolation, malformed/unknown model answers, confidence threshold, fallback on absent key/API errors/deadline, bounded cache/TTL/rate limiting, and cancellation.
- [x] Confirm tests fail, then implement the decision service with dependency-injected SDK transport for unit failure paths.
- [x] Use `score` questions keyed by candidate ID, explicit 0/1/2 relevance rubric, confidence >= 0.75 and score >= 1.5. Treat these as provisional thresholds until live evidence, not measured accuracy.
- [x] POST route is Node runtime, server-only transport, key read from `TYPESAFE_API_KEY`, trusted fixed API endpoint, retry zero, logs off. Reject oversize JSON before decisions; no-store responses.
- [x] `.env.example` contains empty values only. Verification script calls the running server (which loads ignored `.env.local`) for the same typed decision, records model, token usage and elapsed time without key or raw user query logs.

## Task 3 — Client integration and evidence

Files: `src/lib/search-request.ts`, tests, `src/components/photo-canvas.tsx`, project docs and `design/c5-verification.md`.

- [x] Test 250 ms debounce, request replacement and ignored late responses; no stale IDs enter a new query/admission context.
- [x] Keep instant deterministic prefix/colour matching; apply successful Jev expansion only to current multi-word text searches. Reuse the same retrieval for Spill Again without admitting reserve IDs until preloading completes.
- [x] Verify `npm test`, `npm run typecheck`, `npm run build`; inspect desktop/mobile, text/image/clear, reserve spilling/Undo/Keep, rapid typing, unavailable API, reduced motion and photo readiness/failure in unit checks; representative canvas interactions in the browser.
- [ ] If a key is configured, verify live SDK response, actual latency and usage, plus unavailable/deadline paths. Otherwise leave the live gate unchecked.
- [x] Update README/spec/decisions/memory/implementation-plan with actual scope and evaluation. C5a is the independently passing preparation checkpoint; publication identity and remote readback are recorded by its Git tag and release tool outputs.
- [ ] Publish full C5 only after live gates; verify Git SHA and GitHub-plugin readback, preserving all published tags.

Primary references verified on 2026-10-04: [TypeSafe SDK](https://docs.typesafe.ai/sdk/javascript), [models](https://docs.typesafe.ai/models), [SDK source v0.6.0](https://github.com/typesafe-ai/typesafe-sdk-js/tree/v0.6.0), [Transformers.js stable model API](https://huggingface.co/docs/transformers.js/v3.8.1/api/models), [ONNX CLIP model](https://huggingface.co/Xenova/clip-vit-base-patch32), [original CLIP](https://github.com/openai/CLIP).
