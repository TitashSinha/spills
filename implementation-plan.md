# Spills Implementation Plan

Date: 2026-10-01. Updated after Titash approved the expanded interactions. C0-C2 are historical completed work; unchecked tasks below describe new work.

Goal: publish planning and build the responsive photographic scatter. Architecture: a Next.js page renders a client canvas from a provenance-bearing fixture manifest; a pure layout function assigns deterministic seeded position, rotation, size, and layer. Full catalogue and Jev arrive in later checkpoints.

Stack: Next.js App Router, TypeScript, CSS variables/transforms, Motion, Sharp, Vitest, and browser readback. Motion/Sharp are installed in C2. Keep production photo providers/storage deferred; Jev remains a server-side decision adapter distinct from image features.

## C0 — Publish planning

- [x] Create README.md and .gitignore. Review the four project documents and revised wireframes for consistency.
- [x] Publish these documents and design references to private TitashSinha/spills using native Git transport with existing credentials; verify through the GitHub plugin the resulting remote commit.
- [x] Initialize local Git, configure origin, and work on build/c1-visual-canvas rather than overwriting unrelated work.

## C1 — Visual canvas

Files: package.json, package-lock.json, tsconfig.json, next-env.d.ts, src/app/layout.tsx, src/app/page.tsx, src/app/globals.css, src/components/photo-canvas.tsx, src/lib/scatter.ts, src/lib/scatter.test.ts, src/data/photos.json, public/photos/*, scripts/prepare-fixtures.ps1.

- [x] Install Next.js/React/TypeScript/Vitest dependencies. Add dev/build/typecheck/test scripts.
- [x] Prepare a small fixture set from Wikimedia Commons file metadata whose explicit licence is CC0, with source URLs, creator, dimensions, verification date, and local thumbnails. Reject other or restricted records. Do not claim a 500-image catalogue.
- [x] Write tests that require identical inputs/seed to preserve a layout, different seeds to change it, unique photo IDs, finite viewport-relative transforms, mobile count limits, and rotations within bounds. Run before scatter implementation and confirm failure.
- [x] Implement createScatter(photos, width, height, seed), producing id, x, y, width, height, rotation, and zIndex. Use jittered coverage cells to avoid giant holes while retaining irregular overlapping placement. Never duplicate an asset to meet a target count.
- [x] Render each photo as one transformed print with border and shadow. Add ResizeObserver, one session seed, a fixed centred search input, image failure handling, accessible labels, and reduced-motion CSS. Search is intentionally inactive at this visual checkpoint; do not fake backend results.
- [x] Run npm test, npm run typecheck, npm run build. Start the local server and inspect desktop and mobile in the browser; verify image loading, actual rotation of image contents, legibility, viewport coverage, and resize behaviour.
- [x] Save visual evidence. Update README/memory/decisions with actual results and limitations. Commit and publish C1 through GitHub; verify the remote commit and file content.

## Remaining checkpoints

Execute in the order below. Create a focused detailed task plan before each future checkpoint; C5a preparation is implemented; full C5 live verification is next; c5-plan.md, c2-motion-plan.md, c3a-plan.md, c3b-plan.md and c4-plan.md record implemented work. Use executing-plans for inline implementation; do not start concurrent agents without user authorization. Every completed checkpoint requires relevant tests, typecheck/build, desktop/mobile browser readback, updated evidence/docs, commit/push, and remote SHA verification. Preserve published checkpoint tags, including c3a-feedback.

### C2 — Published baseline

- [x] Deterministic prefix/colour filtering, whole-photo exit/reflow, clear restoration, fixture colour measurement. Published f904fa7bb32122f1e428d177cf271d876cad509d as c2; see c2-plan.md for actual checks.

### C2-motion — Physical motion revision (complete, 2026-10-02)

Files: src/lib/photo-motion.ts and its tests (new); src/components/photo-canvas.tsx, src/app/globals.css (modify only as necessary); browser evidence under design/.

- [x] Implement seeded edge-exit/entry geometry and varied timing while retaining identity, caps, and result-set stability.
- [x] Replace fade/shrink-dominant exits with swats and introduce matches from varied edges; glide/enlarge/rotate survivors into distributed positions.
- [x] Redirect interrupted motion from current transforms; verify rapid typing, re-entry, clear, unchanged results, resize, and reduced motion. No new gesture controls in this checkpoint.
- [x] Validate browser feel against the tabletop gesture, save evidence, and publish c2-motion. See c2-motion-plan.md and design/c2-motion-verification.md for checks.

### C3a — Hold, drag, Keep/Release, hidden arrangement (complete, 2026-10-02)

Files: src/lib/photo-gestures.ts and tests, src/lib/canvas-state.ts and tests, src/components/photo-print.tsx, src/components/photo-preview.tsx (new); photo-canvas.tsx and globals.css (modify).

- [x] Plan and test exclusive gesture states: idle, hold candidate, upright drag, Ctrl free drag, and preview. Initial threshold 8 CSS px; stationary hold 750 ms; cover early release, pointer cancel/loss, blur, query change, unmount, and mobile native-gesture conflicts.
- [x] Extract interactive photo rendering and implement pointer capture, upright ratio-preserving viewing size, canvas placement, and contextual Keep/Release.
- [x] Separate kept placements from ordinary reflow. Verify query/clear survival, fixed dimensions, repositioning, viewport fitting, and layers: ordinary < kept < search < overlay.
- [x] Implement closable keyboard/hold preview with provenance and focus restoration. Do not preserve old hover-transfer or click-to-pin behaviour.
- [x] Implement undisclosed Ctrl + primary-button drag preserving ordinary size/rotation, raising above ordinary peers, and bypassing preview/Keep/search submission. Confirm no UI advertises it.
- [x] Provide keyboard access to visible actions and repositioning. Keep state is session-local until durability is separately decided. Publish c3a after gesture and browser gates.

### C3b — Reserve, Spill Again, Undo (complete, 2026-10-04)

Files: src/data/photos.json and reserve manifest, scripts/prepare-fixtures.ps1, scripts/measure-colours.mjs, src/lib/photo-batches.ts and tests, canvas-state.ts and tests; photo-canvas.tsx, globals.css, local public/photos assets.

- [x] Prepare 24 distinct verified ocean/beach/lake reserve photographs and measured colours. Retain provenance and deduplicate against the initial collection. Assert reserve IDs cannot enter initial/direct search before Spill Again admission. Read actual file dimensions and hash thumbnail bytes.
- [x] Add Spill Again beside search. Select query-related alternatives excluding kept IDs, respect count limits, avoid recent IDs when possible, and handle exhausted alternatives without duplicating photos.
- [x] Preload before swapping, keep the current canvas on failure, and reject stale batch revisions. Record an unfiltered composition over the admitted pool with the new spill seed, separately from the current query layout, as the clear baseline.
- [x] Add bounded 20-snapshot Undo history for completed drags, keyboard movement, Keep, Release, and Spill Again; store placements, batches/baseline, admission, and recent state. Undo restores without reroll/refetch; query/preview events do not enter history. Retain the current query and reapply it to the restored eligible pool if it changed since the action.
- [x] Verify repeated spills, sparse/empty results, all-kept/crowded canvases, undo chains, failed loads, and mobile controls. Keep exact copy Keep, Release, Undo, Spill Again. See design/c3b-verification.md; 43 tests, typecheck and build pass.
- [x] Publish and remotely verify the implementation commit 8e80840e0f4f35049e6e2d621a4fafbbc717ee58 on main through Git and the GitHub plugin; preserve prior tags. Fresh c3b includes the release notes; verify its final SHA after this documentation commit.

### C4 — Retrieval boundary and image-query interaction (complete within prototype scope, 2026-10-04)

Files: src/lib/photo-provider.ts, src/lib/photo-provider.test.ts, src/components/search-controls.tsx (new); search.ts, photo-batches.ts, photo-canvas.tsx, spec.md (modify). Any server adapter receives its own focused plan before implementation.

- [x] Define provider-neutral ready photo records and text/image query types over verified fixtures. Preserve pool admission, provenance, deduplication, pixel colours, capped batches, cancellation, and stale-response rules.
- [x] Implement normal drag/drop onto search with visible drop-target feedback, image-ID query, removable thumbnail, clear/text-mode switches, and kept-source preservation. Ctrl drag cannot submit search.
- [x] Make Spill Again preserve either query mode. Validate search-drop versus ordinary drop, interrupted gestures, source disappearance, empty/failure states, and keyboard equivalents.
- [x] Document the metadata/colour-based prototype honestly; visual similarity is not complete until C5's feature evaluation. No stock provider, database/storage, uploads or live Jev added. 52 tests, build/typecheck and responsive mouse/keyboard checks pass; see design/c4-verification.md.
- [x] Publish implementation commit 0854a275b31099a68171be11a348ed526ff664c0 and verify remote SHA with Git and the GitHub plugin. Fresh c4 includes final release notes; verify final main/tag after this documentation commit.

### C5 — Jev and evaluated image features

Files to define in the focused plan: server-only Jev adapter/cache, API route, image-feature adapter and relevance fixtures/tests, optional feature preparation script. Keep image vision separate from the typed Jev decision boundary.

- [ ] Verify the official SDK/model, obtain live configuration through the authorized setup flow, and implement candidate-limited interpretation/reranking, 250 ms debounce, cache, two-second timeout, confidence gate, and deterministic fallback.
- [x] Plan/select an image-feature mechanism against labelled subject/colour/style ocean/nature examples. Compare with metadata-only matching; document actual relevance and limitations. Do not call image-query UI or mocks proof of visual similarity.
- [x] Integrate features into related-photo retrieval and image-query Spill Again, preserving kept state and cancellation. No model training or arbitrary uploads.
- [ ] Verify a real Jev call and failure paths; record usage/latency. Validate image relevance independently. Publish c5 only with live integration evidence and honest feature scope.

C5a preparation is independently verified: pinned local CLIP features with measured-colour/tag ranking, frozen development/additional-case comparison, typed Jev adapter, cache/deadline/rate limits, debounced client and deterministic fallback. 80 tests, typecheck/build and responsive pointer/keyboard checks pass; see design/c5-verification.md. No key/live call exists: the first task is implemented except live configuration, and the final live gate stays unchecked. Publish the passing preparation under fresh c5a; do not tag c5 until live evidence is obtained.

### Before C6 — Product/deployment decisions

- [ ] Recheck C4 native mobile touch when a capable browser/phone is available; the in-app browser verified responsive pointer behaviour but cannot dispatch native touch.
- [ ] Discuss and approve navbar contents/placement, then write its focused design/task plan and implement without adding a separate results screen.
- [ ] Decide persistence contract: session, refresh on same device, or cross-device/account. Implement the selected requirement and recovery/resize checks; do not silently add accounts.
- [ ] Revisit button naming only if requested; current approved copy stays unchanged.
- [ ] If deploying, review source/provider API eligibility/licensing, attribution, quotas, caching, fallback, storage, and hosting; select approved providers. API-fed provider URLs are an option, not an implemented or approved integration.

### C6 — Release verification

- [ ] Run build and relevant tests plus desktop/mobile/keyboard/reduced-motion readback across physical filtering, hold/drag, kept layering, Spill Again/Undo, hidden free arrangement, text/image search, navbar, and chosen persistence.
- [ ] Verify source provenance, real Jev availability/fallback, image-feature claims, stale responses, loading failures, resize, mobile keyboard, and bounded DOM/history.
- [ ] Reconcile README/design/spec/decisions/memory with actual implementation and resolve applicable release decisions. Publish/tag c6 only after these gates pass; deployment remains a separate concrete authorized action.
