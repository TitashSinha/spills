# Spills

A single-screen photographic discovery canvas: scattered prints, one search field, and progressive filtering, with Jev integration planned.

Planning: [design](design.md), [specification](spec.md), [decisions](decisions.md), [current state](memory.md).

## Checkpoints

C0 planning and repository; C1 visual canvas; C2 filtering; C2-motion physical swat/gather; C3a hold/drag/Keep/Release (complete). Next: C3b reserve/Spill Again/Undo; C4 retrieval/image-query UI; C5 live Jev and evaluated image features; navbar/release decisions; C6 verification. See [implementation order](implementation-plan.md) and [interaction plan](c3a-plan.md).

Each checkpoint is verified and published separately. No service keys belong in this repository.

## Run locally

Use Node.js 24 or later (including native TypeScript support for the colour-preparation command). Run `npm ci`, then `npm run dev`, and open http://127.0.0.1:3000.

Validation: `npm test`, `npm run typecheck`, `npm run build`.

## Current implementation

C2 provides live search across all 48 local CC0 fixtures. Subject words and tags match prefixes; named colours match at least 5% measured pixel coverage. Combine terms such as `blue ocean`. C2-motion swats non-matches fully beyond nearby edges, gathers new matches from varied edges, and lets survivors glide, enlarge, and rotate with varied timing. Rapid edits redirect live transforms; returning IDs cancel their old exit. Clear or Escape restores the original ordinary composition while preserving kept photos. Mobile shows at most 28 photos without duplication. The image, paper edge, and shadow rotate as one object. Reduced motion settles positions directly with short fades. Spill Again/Undo and image search remain planned. No database catalogue or real Jev integration exists yet. API sourcing/licensing and deployment storage are deferred.

Fixture preparation: `pwsh -File scripts/prepare-fixtures.ps1`. Wikimedia Commons file metadata is checked for CC0 and restrictions. This is a small curated fixture set, not the production catalogue. Diagrams, museum artwork, and ambiguous third-party-labelled sources are excluded from this prototype selection.

Visual evidence: `design/c1-desktop.png` and `design/c1-mobile.png`.

After preparing/replacing fixture photos, run `npm run measure-colours` to recompute colour coverage from local image pixels. Colour classes are heuristic HSV bands, not semantic image understanding. Search currently makes no server/model calls.

C2 evidence: `design/c2-blue-desktop.png`, `design/c2-blue-mobile.png`. Validation: 11 tests, TypeScript, production build, and browser checks for desktop/mobile, combinations, empty results, clear/backspace, stable layouts and reduced motion.

C2-motion evidence: [browser verification](design/c2-motion-verification.md), `design/c2-motion-desktop.png`, `design/c2-motion-mobile.png`. Validation: 14 tests, TypeScript, production build, live frame readback for edge travel/re-entry, and desktop/mobile/resize/reduced-motion checks. Screenshots show composition; motion was checked separately. Checkpoint tag: `c2-motion` (the original `c2` tag remains intact).

C3a adds stationary 750 ms mouse/touch holds for an uncropped preview with source/creator/licence information. Movement above 8 CSS px drags instead, straightening the photo at its original ratio. Drop then Keep fixes placement and dimensions through searches; Release returns it to ordinary filtering. Contextual View/Move actions and Enter/Space/arrow keys support keyboard use. Up to 28 photos can be kept in the current session; refreshing resets them. Ctrl primary-button drag rearranges ordinary photos without straightening or keeping them; the website exposes no hint for this optional gesture.

C3a evidence: [interaction verification](design/c3a-verification.md), `design/c3a-desktop.png`, `design/c3a-preview-desktop.png`, `design/c3a-mobile.png`, `design/c3a-mobile-canvas.png`. Validation: 30 tests, TypeScript, production build, mouse/touch/keyboard/cancellation/resize/reduced-motion browser checks. Checkpoint tag: `c3a`.
