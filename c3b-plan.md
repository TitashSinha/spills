# C3b Reserve, Spill Again, and Undo implementation plan

> Execute inline with executing-plans. Titash approved the expanded design/spec; no agent delegation.

**Goal:** Offer another query-related spill, preserve kept photos, and undo completed canvas actions.

**Architecture:** A distinct verified CC0 reserve manifest feeds pure seeded batch selection. Session state contains the current canvas arrangements, admitted reserve IDs, recent IDs, query batch, and unfiltered baseline. Immutable pre-action snapshots are bounded to 20. A cancellable preload boundary publishes a batch atomically after readiness and rejects stale completions.

**Stack:** Existing React, TypeScript, Motion, Sharp, Vitest, and native browser checks. No production provider, database, persistence, or Jev changes.

## Defaults

- Desktop spills select up to 48 ordinary/kept photos combined, matching the existing fixture wall; mobile uses 28. Direct search retains the existing 72/28 render caps.
- Up to 24 separate ocean/nature reserve fixtures, with source metadata, CC0 licence verification, SHA-256 fingerprints, measured colours, and ID/source/hash deduplication against initial fixtures.
- Initial/direct search excludes reserve until a successful spill admits selected reserve IDs. Recent IDs are bounded to 144; prefer unseen/unrecent alternatives, then other recently seen photos, then current photos when alternatives run out. Never duplicate or include kept IDs in ordinary batches.
- An empty query result or all-kept mobile canvas produces a concise notice; exhaustion may reflow existing matches. Failed/aborted preload leaves canvas/admission/history unchanged. Five-second image readiness timeout.
- Spill stores an unfiltered baseline from the admitted pool separately from a query-specific batch. Clear uses that baseline and preserves kept photos.
- Record completed normal/Ctrl drags, keyboard repositioning, Keep, Release, and successful Spill Again. Query, preview, selection, failure, and cancelled gestures add no entries.
- Undo restores snapshots without loading or rerolling. If the query changed since the action, retain it, reset ordinary manual arrangements, and filter the restored eligible pool. Restore kept records intact.
- Keep exact copy Spill Again, Undo, Keep, Release, View, Move and preserve tactile button feedback. Compact layouts put spill/undo beneath the centred search; contextual actions avoid the controls.

## Tasks

- [x] Extend fixture preparation with a reserve mode; retain initial assets and prepare/deduplicate reserve. Measure both manifests' colours and fingerprints.
- [x] Write failing tests for pool isolation, query relevance, kept exclusion, diversity/exhaustion/caps, admission/baseline/recent bounds, preload failure/cancellation/staleness, and snapshot restoration/query handling/20-entry bounds. Implement pure batch/session helpers and preload boundary; pass tests/typecheck.
- [x] Integrate atomic spill, bounded Undo, and responsive controls into the canvas; preserve all existing gesture/cancellation/preview/kept rules. No API requests at runtime.
- [x] Run build/tests/typecheck/diff checks. Read back desktop/mobile spill/clear/query, kept invariance, Undo chains, interrupted loading, failure, exhaustion, and reduced motion. Save evidence and actual limitations.
- [x] Update project documents, commit, fast-forward main and push the implementation; verify 8e80840e0f4f35049e6e2d621a4fafbbc717ee58 with Git and the GitHub plugin. Fresh c3b includes the final release notes; verify final main/tag after publication. Prior tags remain intact. C4 is next.

## Verification / 2026-10-04

43 tests, typecheck, and production build passed. Desktop/native-touch/keyboard readback covered pool isolation, repeated/query spills, fixed kept geometry, exact Undo chains, failure/stale loads, empty/exhausted results, all-kept capacity, compact controls, resize, and full/reduced motion. See design/c3b-verification.md and paired screenshots. File-level assertions caught thumbnail metadata dimension mismatches; manifests now use actual decoded file dimensions. Keyboard focus returns to Spill Again after its temporary disabled state, without taking focus from another control.
