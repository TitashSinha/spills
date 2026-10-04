# C4 image-query implementation plan

> Execute inline with executing-plans. The approved design/spec defines drag-to-search and C4 scope; retain the existing checkpoint branch workflow and no delegation.

**Goal:** Search using an existing photo on the same homepage, with a removable thumbnail and query-aware Spill Again.

**Architecture:** `SearchQuery` accepts existing text strings or `{ imageId: string }`. Pure matching uses shared subject tags/meaningful title words or colour histogram overlap; source IDs are excluded from ordinary results. A provider interface returns verified ready fixture records and bounds retrieval. Query keys distinguish text from photo IDs in batch/history state. Captured pointer release coordinates arbitrate normal canvas drop versus search drop; Ctrl gestures cannot submit. Search controls are a focused component.

**Stack:** Existing React/Next.js, TypeScript, Motion, Vitest and native browser checks. No dependencies, uploads, external processing, stock provider, database or Jev changes.

## Contract and defaults

- Keep the approved central field, placeholder and visual tactile feedback. In image mode show the source thumbnail and `Find related photos`; removing it clears, typing switches to text. The thumbnail remains even when its ordinary source disappears from results.
- Related fixtures share a non-generic subject tag/meaningful title word, or have histogram intersection at least 0.7 across measured named colours. Exclude the source itself. This is a metadata/colour prototype, not evaluated semantic visual similarity.
- Direct retrieval only uses initial/admitted reserve records; Spill Again can select new related reserve. Preserve ID/source/byte deduplication, provenance, caps, failed-ID exclusion, cancellation, kept geometry, admission, clear baseline and bounded Undo.
- Release pointer inside the actual search form bounds submits once. Crossing then releasing elsewhere only positions the photo. Cancel/blur/resize/query change clears target feedback. Ctrl ordinary drag bypasses it; a Ctrl-held kept drag also cannot submit image search.
- A visible contextual `Search` action supplies the keyboard equivalent. Keep/Release, View, Move retain their copy and pop. Use one action row in a 320 px panel capped at viewport minus 24 px; this retains clearance above search even at 390 x 320 with expanded Move directions. A second Search row was rejected after browser verification because it overlapped search at compact heights.
- Search/drop/clear/mode switches add no Undo step. Undo retains the active text/image query; image query identity is part of the query key. A missing/failed source gives an empty result and concise notice, retaining its removable thumbnail.

## Tasks

- [x] Add failing tests for typed query identity, meaningful relatedness/source exclusion, pool isolation, provider dedup/caps/abort/missing source, image-query spills/kept source, history mode changes, and release-point/Ctrl/cancel arbitration. Run `npm test` and confirm the new assertions fail.
- [x] Implement `queryKey`, `isFiltering`, `filterQueryPhotos` in search.ts; `ReadyPhoto`, `PhotoProvider`, fixture provider search/retrieve in photo-provider.ts. Extend `planSpill` and history signatures to SearchQuery. Run tests/typecheck.
- [x] Implement `searchDrop(point, bounds, blocked)` and pass final release coordinates through PhotoGesture. PhotoPrint reports normal pointer travel/end and cancellation; search drop bypasses placement commit and kept geometry mutation.
- [x] Extract SearchControls, implement source thumbnail/remove/text switch/drop feedback, integrate contextual Search and typed retrieval/preload into PhotoCanvas. Keep search focus and cancellation rules.
- [x] Run tests/typecheck/build/diff checks. Verify desktop and mobile-viewport pointer drops, crossing/outside/cancel/Ctrl, keyboard Search, kept-source invariance, reserve isolation/image-query Spill Again/Undo, source disappearance, rapid mode changes, failed/stale readiness, clear, resize and full/reduced motion. Save paired evidence. Native touch dispatch was attempted but is unsupported in the available in-app browser; recheck with Chrome before C6.
- [x] Update README/design/spec/decisions/memory and implementation plan. Commit and fast-forward main; implementation 0854a275b31099a68171be11a348ed526ff664c0 is pushed and verified through Git and the GitHub plugin. Fresh c4 includes release notes; verify final main/tag, clean tree and preserved tags after publication. C5 is next. Native-touch follow-up remains a pre-C6 verification item.

## Test examples and interfaces

`filterQueryPhotos<T extends SearchablePhoto>(candidates: T[], query: SearchQuery, catalogue: T[]): T[]` retains text prefix/colour behaviour and resolves an image source from the full known catalogue before filtering eligible candidates.

`PhotoProvider.search({ query, admittedIds, excludedIds, purpose, limit, signal }): ReadyPhoto[]` and `retrieve(request): Promise<ReadyPhoto[]>` share eligibility/relevance/cap rules; retrieve rechecks cancellation after its async boundary. `purpose` is `eligible` or `spill`; limit is clamped to 0..72. `get(id)` keeps source provenance accessible independently of visible results.

```ts
expect(filterQueryPhotos([ocean, blueLake, redArchitecture], { imageId: ocean.id }, all).map(p => p.id)).toEqual([blueLake.id]);
expect(provider.search({ query: { imageId: ocean.id }, admittedIds: [], purpose: 'eligible' }).every(p => p.pool === 'initial')).toBe(true);
expect(planSpill(all, batch, { imageId: ocean.id }, [ocean.id], currentIds, 28)?.batch.queryBatch?.query).toBe(queryKey({ imageId: ocean.id }));
expect(searchDrop({ x: 120, y: 140 }, { left: 100, top: 100, right: 300, bottom: 160 }, true)).toBe(false);
```

Run `npm test`, `npm run typecheck`, `npm run build` and `git diff --check`. Browser evidence must distinguish UI/state checks from semantic relevance claims. Do not move published tags.
