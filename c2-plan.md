# C2: Live filtering and rebalanced scatter

Historical completed plan, published as c2 at f904fa7bb32122f1e428d177cf271d876cad509d. On 2026-10-01 Titash approved a motion revision; see c2-motion-plan.md for the next work. Completed checkboxes below do not imply the new swat/gather motion is implemented.

Approved direction: preserve photo identity while non-matches exit and survivors enlarge, move, and receive new rotations. Clear restores the original session composition.

- [x] Add Motion and Sharp dependencies. Work on build/c2-filtering.
- [x] Write failing tests for case/whitespace normalization, prefix matching, combined subject/colour queries, blue pixel coverage rather than title alone, stable result-set seed, restoration, and enlargement limits.
- [x] Implement src/lib/search.ts: filterPhotos returns full-fixture matches. Colour queries use measured coverage >= 5%; remaining tokens match word/tag prefixes. No Jev simulation or network requests.
- [x] Implement src/lib/colours.ts and scripts/measure-colours.mjs: inspect local image pixels and persist named-colour coverage in src/data/photos.json. Validate saturated/grey/dark sample pixels. This brings the small fixture's colour processing forward from C4 so "blue" works honestly now.
- [x] Extend src/lib/scatter.ts with filtered enlargement limits based on base widths, source resolution, and viewport. Derive filtered layout seed from matched IDs so unchanged result sets do not reshuffle. Sparse results keep breathing room once limits are reached.
- [x] Update photo-canvas.tsx with memoized matching, AnimatePresence exit, whole-photo transitions, empty state, clear action, result announcement, failed-image exclusion, and IME composition handling. Input stays focused. No async requests exist at C2, so stale server responses cannot occur.
- [x] Run tests, typecheck, production build; inspect desktop/mobile filtering, blue, multiword, empty, backspace, clear and stable results. Check reduced motion and console errors. Save evidence.
- [x] Update documentation and publish C2 to main with tag c2; verify remote SHA. C3 was the planned next checkpoint at publication; the new approved sequence starts with C2-motion, then C3a/C3b. Production catalogue decisions remain deferred and real Jev remains C5.
