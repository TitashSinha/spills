# Spills

A single-screen photographic discovery canvas: scattered prints, one search field, and progressive filtering, with Jev integration planned.

Planning: [design](design.md), [specification](spec.md), [decisions](decisions.md), [current state](memory.md).

## Checkpoints

C0 planning and repository; C1 visual canvas; C2 filtering; C2-motion physical swat/gather; C3a hold/drag/Keep/Release; C3b reserve/Spill Again/Undo; C4 retrieval/image-query UI (complete within the documented prototype scope). Next is C5 live Jev and evaluated image features, then navbar/release decisions and C6 verification. See [implementation order](implementation-plan.md) and [C4 plan](c4-plan.md).

Each checkpoint is verified and published separately. No service keys belong in this repository.

## Run locally

Use Node.js 24 or later (including native TypeScript support for the colour-preparation command). Run `npm ci`, then `npm run dev`, and open http://127.0.0.1:3000.

Validation: `npm test`, `npm run typecheck`, `npm run build`.

## Current implementation

C4 provides live text/photo queries across 48 initial local CC0 fixtures plus reserve photos admitted by successful spills. Subject words and tags match prefixes; named colours match at least 5% measured pixel coverage. Combine terms such as `blue ocean`. C2-motion swats non-matches fully beyond nearby edges, gathers new matches from varied edges, and lets survivors glide, enlarge, and rotate with varied timing. Rapid edits redirect live transforms; returning IDs cancel their old exit. Clear or Escape restores the latest unfiltered composition while preserving kept photos. Mobile shows at most 28 photos without duplication. The image, paper edge, and shadow rotate as one object. Reduced motion settles positions directly with short fades. No database catalogue or real Jev integration exists yet. API sourcing/licensing and deployment storage are deferred.

Fixture preparation: `pwsh -File scripts/prepare-fixtures.ps1`; add `-Reserve` to prepare the separate reserve. There are 72 local photographs: 48 initial and 24 ocean/beach/lake reserve. Wikimedia Commons file metadata is checked for CC0 and restrictions. ID, source URL, and SHA-256 thumbnail bytes prevent exact duplicates. This is a small curated fixture set, not the production catalogue. Diagrams, museum artwork, and ambiguous third-party-labelled sources are excluded from this prototype selection.

Visual evidence: `design/c1-desktop.png` and `design/c1-mobile.png`.

After preparing/replacing fixture photos, run `npm run measure-colours` to recompute actual file dimensions, fingerprints, and colour coverage in both manifests. Colour classes are heuristic HSV bands, not semantic image understanding. Search currently makes no server/model calls.

C2 evidence: `design/c2-blue-desktop.png`, `design/c2-blue-mobile.png`. Validation: 11 tests, TypeScript, production build, and browser checks for desktop/mobile, combinations, empty results, clear/backspace, stable layouts and reduced motion.

C2-motion evidence: [browser verification](design/c2-motion-verification.md), `design/c2-motion-desktop.png`, `design/c2-motion-mobile.png`. Validation: 14 tests, TypeScript, production build, live frame readback for edge travel/re-entry, and desktop/mobile/resize/reduced-motion checks. Screenshots show composition; motion was checked separately. Checkpoint tag: `c2-motion` (the original `c2` tag remains intact).

C3a adds stationary 750 ms mouse/touch holds for an uncropped preview with source/creator/licence information. Movement above 8 CSS px drags instead, straightening the photo at its original ratio. Drop then Keep fixes placement and dimensions through searches; Release returns it to ordinary filtering. Contextual View/Move actions and Enter/Space/arrow keys support keyboard use. Up to 28 photos can be kept in the current session; refreshing resets them. Ctrl primary-button drag rearranges ordinary photos without straightening or keeping them; the website exposes no hint for this optional gesture.

C3a evidence: [interaction verification](design/c3a-verification.md), `design/c3a-desktop.png`, `design/c3a-preview-desktop.png`, `design/c3a-mobile.png`, `design/c3a-mobile-canvas.png`. Validation: 30 tests, TypeScript, production build, mouse/touch/keyboard/cancellation/resize/reduced-motion browser checks. Checkpoint tag: `c3a`.

C3b adds Spill Again beside search (below it on compact screens). Spills choose up to 48 photos on desktop or 28 on mobile, counting kept photos, and favour alternatives outside recent history. Reserve photos remain absent from initial/direct search until a successful spill selects them. Incoming photos preload before the swap; failure/cancellation leaves canvas, admission, and history intact. Clear uses the latest general spill baseline. Kept photos retain their placement and size.

Undo stores up to 20 completed drag, keyboard movement, Keep, Release, and Spill Again snapshots. It restores batch and placement state without rerolling or fetching. It retains the current search; if that search changed, ordinary photos reflow against the restored eligible pool. Query edits and previews add no history. Refresh resets the entire session.

C3b evidence: [batch/Undo verification](design/c3b-verification.md), `design/c3b-desktop.png`, `design/c3b-mobile.png`. Validation: 43 tests, TypeScript, production build, desktop/native-touch/keyboard, failed and stale loads, all-kept capacity, compact controls, resize, and full/reduced-motion checks. Implementation commit `8e80840e0f4f35049e6e2d621a4fafbbc717ee58` was pushed to main and verified through Git and the GitHub plugin. Checkpoint tag: `c3b`, including the release notes.

C4 adds normal drag-to-search with visible drop-target feedback, a removable source thumbnail, and contextual Search for keyboard access. Crossing the bar then releasing elsewhere only arranges the photo; Ctrl gestures cannot submit search. A kept source stays fixed. Type to switch back to text; remove/Escape clears. The source remains accessible as a thumbnail even when absent from ordinary results. Spill Again and Undo respect either query mode without admitting reserve through direct search.

Related-photo matching is a metadata/colour prototype: shared meaningful subjects or named-colour histogram overlap of at least 0.7. The source ID is excluded from ordinary results. Semantic visual/style similarity remains C5 work. The provider boundary preserves ready records, provenance, deduplication, eligibility, caps and cancellation; runtime retrieval still uses local fixtures.

C4 evidence: [photo-search verification](design/c4-verification.md), `design/c4-desktop.png`, `design/c4-mobile.png`. 52 tests, typecheck/build, native mouse/keyboard and responsive/full/reduced-motion checks pass. Chrome was unavailable; this checkpoint used the in-app browser, whose native-touch dispatch is unsupported. Mobile viewport checks passed with pointer input; native touch remains unverified for C4. Implementation commit `0854a275b31099a68171be11a348ed526ff664c0` is pushed to main and verified with Git and the GitHub plugin. Checkpoint tag: `c4`, including release notes.
